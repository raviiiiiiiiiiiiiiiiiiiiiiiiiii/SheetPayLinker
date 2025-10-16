# Netlify Deployment Guide

## What This Does

Simple payment redirector: 
- Takes order number from URL (`?order=1091`)
- Looks it up in Google Sheets
- Redirects to Razorpay payment link

**No UI, just a clean redirect.**

## Files for Netlify

✅ `netlify/functions/server.js` - Serverless function  
✅ `netlify.toml` - Netlify config (auto-detected)  
✅ `package.json` - Dependencies  

## Deploy Steps

### 1. Setup Environment

```bash
cp .env.example .env
```

Add your credentials to `.env`:
- Google Service Account email + private key
- Razorpay API key + secret

### 2. Test Locally

```bash
npm install
npm start
```

Visit: `http://localhost:5000/?order=1091`

### 3. Deploy to Netlify

**Via Dashboard:**
1. Push to GitHub
2. Import in Netlify
3. Add environment variables in Site Settings
4. Deploy

**Via CLI:**
```bash
netlify deploy --prod
```

## Environment Variables for Netlify

Set in **Site settings → Environment variables**:

- `GOOGLE_CLIENT_EMAIL`
- `GOOGLE_PRIVATE_KEY` (include `\n` for line breaks)
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`

## Google Sheet Requirements

- Sheet ID: `1sBszz9zphrpEDOG0Rxj5WMQNA-mftaeynNf5HV5vujA`
- Header with "order number"
- Header with "total" or "amount"
- Share with service account email

## Testing

After deployment, test with:
```
https://your-netlify-site.com/?order=1091
```

Should redirect immediately to Razorpay.

## Troubleshooting

**Redirect not working:**
- Check Netlify function logs
- Verify environment variables are set
- Ensure Google Sheet is shared with service account

**Order not found:**
- Verify order exists in sheet
- Check column headers match requirements

See `README.md` for detailed documentation.
