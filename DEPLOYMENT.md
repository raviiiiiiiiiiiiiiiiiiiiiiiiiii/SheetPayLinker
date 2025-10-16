# Quick Deployment Guide

## Files Included

### Core Application Files
- ✅ `server.js` - Main Express server for local development
- ✅ `netlify/functions/server.js` - Netlify serverless function
- ✅ `public/index.html` - Frontend landing page
- ✅ `package.json` - Dependencies and scripts
- ✅ `netlify.toml` - Netlify deployment configuration
- ✅ `.env.example` - Environment variables template
- ✅ `.gitignore` - Git ignore rules
- ✅ `README.md` - Complete documentation

## Quick Start (3 Steps)

### 1. Setup Environment
```bash
cp .env.example .env
```

Then edit `.env` with your credentials:
- Google Service Account email and private key
- Razorpay API key and secret

### 2. Test Locally
```bash
npm install
npm start
```

Visit: `http://localhost:5000/?order=1091`

### 3. Deploy to Netlify

**Via Netlify Dashboard:**
1. Push code to GitHub
2. Connect repository in Netlify
3. Add environment variables in Site Settings
4. Deploy!

**Via Netlify CLI:**
```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

## Environment Variables Checklist

When deploying to Netlify, add these in **Site settings → Environment variables**:

- [ ] `GOOGLE_CLIENT_EMAIL`
- [ ] `GOOGLE_PRIVATE_KEY` (include `\n` for line breaks)
- [ ] `RAZORPAY_KEY_ID`
- [ ] `RAZORPAY_KEY_SECRET`

## How It Works

1. User clicks link: `https://your-site.com/?order=%231091`
2. System cleans order number (removes `#`)
3. Looks up order in Google Sheet (ID: `1sBszz9zphrpEDOG0Rxj5WMQNA-mftaeynNf5HV5vujA`)
4. Gets the total amount
5. Creates Razorpay payment link
6. Auto-redirects user to Razorpay

## Google Sheet Requirements

Your sheet must have:
- Header row with a column containing "order number"
- Header row with a column containing "total" or "amount"
- Share access with your Google Service Account email

## Support

See `README.md` for detailed documentation and troubleshooting.
