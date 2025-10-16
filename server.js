require('dotenv').config();
const express = require('express');
const { google } = require('googleapis');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.static('public'));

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
      return res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Payment System</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .error { color: #d32f2f; }
          </style>
        </head>
        <body>
          <h1>Payment System</h1>
          <p class="error">No order number provided. Please use ?order=XXXX in the URL.</p>
        </body>
        </html>
      `);
    }

    const cleanOrderNumber = decodeURIComponent(orderParam).replace('#', '');

    const orderData = await findOrderInSheet(cleanOrderNumber);

    if (!orderData) {
      return res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Order Not Found</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .error { color: #d32f2f; }
          </style>
        </head>
        <body>
          <h1>Order Not Found</h1>
          <p class="error">Order number "${cleanOrderNumber}" was not found in the system.</p>
        </body>
        </html>
      `);
    }

    const paymentLink = await createRazorpayPaymentLink(cleanOrderNumber, orderData.total);

    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Redirecting to Payment</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            text-align: center;
            padding: 50px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
          }
          .loader {
            border: 5px solid #f3f3f3;
            border-top: 5px solid #667eea;
            border-radius: 50%;
            width: 50px;
            height: 50px;
            animation: spin 1s linear infinite;
            margin: 20px auto;
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          .info {
            background: rgba(255,255,255,0.1);
            padding: 20px;
            border-radius: 10px;
            display: inline-block;
            margin-top: 20px;
          }
        </style>
        <script>
          setTimeout(function() {
            window.location.href = '${paymentLink}';
          }, 2000);
        </script>
      </head>
      <body>
        <h1>Redirecting to Razorpay...</h1>
        <div class="loader"></div>
        <div class="info">
          <p>Order: ${cleanOrderNumber}</p>
          <p>Amount: ₹${orderData.total.toFixed(2)}</p>
        </div>
        <p>Please wait while we redirect you to the payment page...</p>
      </body>
      </html>
    `);
  } catch (error) {
    console.error('Error processing request:', error);
    res.status(500).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Error</title>
        <style>
          body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
          .error { color: #d32f2f; }
        </style>
      </head>
      <body>
        <h1>Error</h1>
        <p class="error">An error occurred while processing your request. Please try again later.</p>
      </body>
      </html>
    `);
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
