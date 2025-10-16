require('dotenv').config();
const express = require('express');
const { google } = require('googleapis');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 5000;

const GOOGLE_SHEET_ID = '1sBszz9zphrpEDOG0Rxj5WMQNA-mftaeynNf5HV5vujA';

async function getGoogleSheetsClient() {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_CLIENT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });

  const client = await auth.getClient();
  return google.sheets({ version: 'v4', auth: client });
}

async function findOrderInSheet(orderNumber) {
  try {
    const sheets = await getGoogleSheetsClient();
    
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: GOOGLE_SHEET_ID,
      range: 'Sheet1!A:Z',
    });

    const rows = response.data.values;
    if (!rows || rows.length === 0) {
      return null;
    }

    const headers = rows[0];
    const orderColumnIndex = headers.findIndex(h => 
      h.toLowerCase().includes('order') && h.toLowerCase().includes('number')
    );
    const totalColumnIndex = headers.findIndex(h => 
      h.toLowerCase().includes('total') || h.toLowerCase().includes('amount')
    );

    if (orderColumnIndex === -1 || totalColumnIndex === -1) {
      console.error('Could not find order number or total column in sheet');
      return null;
    }

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (row[orderColumnIndex] && row[orderColumnIndex].toString().trim() === orderNumber) {
        return {
          orderNumber: row[orderColumnIndex],
          total: parseFloat(row[totalColumnIndex]?.toString().replace(/[^0-9.]/g, '')) || 0,
        };
      }
    }

    return null;
  } catch (error) {
    console.error('Error reading Google Sheet:', error);
    throw error;
  }
}

async function createRazorpayPaymentLink(orderNumber, amount) {
  try {
    const razorpayAuth = Buffer.from(
      `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
    ).toString('base64');

    const amountInPaise = Math.round(amount * 100);

    const response = await axios.post(
      'https://api.razorpay.com/v1/payment_links',
      {
        amount: amountInPaise,
        currency: 'INR',
        description: `Payment for Order ${orderNumber}`,
        reference_id: orderNumber,
        callback_method: 'get',
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${razorpayAuth}`,
        },
      }
    );

    return response.data.short_url;
  } catch (error) {
    console.error('Error creating Razorpay payment link:', error.response?.data || error);
    throw error;
  }
}

app.get('/', async (req, res) => {
  try {
    const orderParam = req.query.order;

    if (!orderParam) {
      return res.status(400).send('Error: No order number provided. Use ?order=XXXX');
    }

    const cleanOrderNumber = decodeURIComponent(orderParam).replace('#', '');

    const orderData = await findOrderInSheet(cleanOrderNumber);

    if (!orderData) {
      return res.status(404).send(`Error: Order ${cleanOrderNumber} not found`);
    }

    const paymentLink = await createRazorpayPaymentLink(cleanOrderNumber, orderData.total);

    res.redirect(paymentLink);
  } catch (error) {
    console.error('Error processing request:', error);
    res.status(500).send('Error: Unable to process payment request');
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
