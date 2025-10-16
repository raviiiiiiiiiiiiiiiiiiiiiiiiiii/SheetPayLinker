# Razorpay Payment Gateway with Google Sheets

A simple Netlify-ready payment redirector that integrates Google Sheets with Razorpay.

## How It Works

1. User visits: `https://your-site.com/?order=%231091` (or `?order=1091`)
2. System cleans the order number (removes `#`)
3. Looks up order in Google Sheet
4. Gets the total amount
5. Creates Razorpay payment link
6. **Redirects immediately to Razorpay** (no UI, just a simple redirect)

## Project Structure

```
.
├── server.js                    # Express server for local development
├── netlify/
│   └── functions/
│       └── server.js           # Netlify serverless function
├── package.json                # Dependencies
├── netlify.toml                # Netlify configuration
├── .env.example                # Environment variables template
└── README.md                   # This file
```

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create `.env` from the example:

```bash
cp .env.example .env
```

Fill in your credentials in `.env`:

```env
GOOGLE_CLIENT_EMAIL=your-service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour-Key\n-----END PRIVATE KEY-----\n"
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=your_secret
```

### 3. Google Sheets Setup

1. Create Google Cloud Project and enable Sheets API
2. Create Service Account and download JSON credentials
3. Extract `client_email` and `private_key` from JSON
4. Share your Google Sheet with the service account email

**Sheet ID:** `1sBszz9zphrpEDOG0Rxj5WMQNA-mftaeynNf5HV5vujA`

**Required columns:**
- Header with "order number" (case-insensitive)
- Header with "total" or "amount" (case-insensitive)

### 4. Razorpay Setup

1. Get API credentials from Razorpay Dashboard
2. Use test keys for development

## Local Testing

```bash
npm start
```

Visit: `http://localhost:5000/?order=1091`

## Deploy to Netlify

### Option 1: Netlify Dashboard

1. Push to GitHub
2. Import project in Netlify
3. Add environment variables in Site Settings → Environment variables:
   - `GOOGLE_CLIENT_EMAIL`
   - `GOOGLE_PRIVATE_KEY` (include `\n` for newlines)
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
4. Deploy

### Option 2: Netlify CLI

```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

## API Behavior

### Success
- **HTTP 302 Redirect** to Razorpay payment link

### Errors
- **400**: No order parameter provided
- **404**: Order not found in sheet
- **500**: Server error (check logs)

## Environment Variables for Netlify

Add these in **Site settings → Environment variables**:

| Variable | Description |
|----------|-------------|
| `GOOGLE_CLIENT_EMAIL` | Service account email |
| `GOOGLE_PRIVATE_KEY` | Service account private key (with `\n`) |
| `RAZORPAY_KEY_ID` | Razorpay API key |
| `RAZORPAY_KEY_SECRET` | Razorpay secret key |

## Troubleshooting

### "Could not find order number or total column"
- Verify sheet headers contain "order number" and "total" or "amount"

### "Error reading Google Sheet"
- Check service account has access to sheet
- Verify `GOOGLE_PRIVATE_KEY` has proper `\n` characters

### Netlify deployment issues
- Ensure all environment variables are set
- Check Netlify function logs for errors

## Security

- Never commit `.env` to Git
- Use test keys for development
- Rotate API keys regularly

## Technologies

- Express.js
- Google Sheets API
- Axios (Razorpay API)
- Serverless-http (Netlify adapter)

## License

ISC
