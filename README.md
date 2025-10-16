# Razorpay Payment Gateway with Google Sheets

A Netlify-ready Node.js + Express project that integrates Google Sheets with Razorpay for automated payment link generation.

## Features

- 📊 Reads order data from Google Sheets
- 💳 Generates Razorpay payment links automatically
- 🔗 URL-based order lookup with `?order=%231091`
- 🚀 Netlify-ready deployment
- 🔒 Secure environment variable management

## Project Structure

```
.
├── server.js                    # Main Express server (for local development)
├── netlify/
│   └── functions/
│       └── server.js           # Netlify serverless function
├── public/
│   └── index.html              # Frontend landing page
├── package.json                # Dependencies and scripts
├── netlify.toml                # Netlify configuration
├── .env.example                # Environment variables template
└── README.md                   # This file
```

## Setup Instructions

### 1. Clone and Install

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in your credentials:

```env
# Google Sheets API Configuration
GOOGLE_CLIENT_EMAIL=your-service-account-email@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour-Private-Key-Here\n-----END PRIVATE KEY-----\n"

# Razorpay API Configuration
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret_key
```

### 3. Google Sheets Setup

1. Create a Google Cloud Project
2. Enable Google Sheets API
3. Create a Service Account
4. Download the JSON key file
5. Extract `client_email` and `private_key` from the JSON
6. Share your Google Sheet with the service account email (with Viewer permissions)

**Google Sheet ID:** `1sBszz9zphrpEDOG0Rxj5WMQNA-mftaeynNf5HV5vujA`

**Required Sheet Format:**
- Column with "order number" in header
- Column with "total" or "amount" in header

### 4. Razorpay Setup

1. Sign up at [Razorpay](https://razorpay.com/)
2. Get your API keys from Dashboard → Settings → API Keys
3. Use test keys for development (`rzp_test_...`)

## Local Development

Run the server locally:

```bash
npm start
```

Visit: `http://localhost:5000/?order=1091`

## Netlify Deployment

### Option 1: Netlify CLI

```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

### Option 2: Netlify Dashboard

1. Push your code to GitHub
2. Go to [Netlify](https://netlify.com)
3. Click "Add new site" → "Import an existing project"
4. Connect your GitHub repository
5. Netlify will auto-detect the `netlify.toml` configuration
6. Add environment variables in Netlify Dashboard:
   - Go to Site settings → Environment variables
   - Add all variables from `.env.example`

### Environment Variables in Netlify

Add these in Netlify Dashboard → Site settings → Environment variables:

- `GOOGLE_CLIENT_EMAIL`
- `GOOGLE_PRIVATE_KEY` (include the full key with \n line breaks)
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`

**Important:** For `GOOGLE_PRIVATE_KEY`, make sure to include the newline characters (`\n`) in the value.

## Usage

### URL Format

```
https://your-site.com/?order=%231091
```

or

```
https://your-site.com/?order=1091
```

### How It Works

1. User visits the URL with an order number
2. System cleans the order number (removes # encoding)
3. Searches for the order in Google Sheets
4. Retrieves the total amount
5. Creates a Razorpay payment link
6. Auto-redirects the user to Razorpay payment page

## Error Handling

- **No order parameter:** Shows error message
- **Order not found:** Displays "Order Not Found" page
- **API errors:** Shows generic error message

## API Endpoints

### GET `/`

Main endpoint that handles order lookup and payment link generation.

**Query Parameters:**
- `order` (required): Order number (e.g., `1091` or `%231091`)

**Response:** HTML page with auto-redirect to Razorpay

## Technologies Used

- **Express.js** - Web framework
- **Google Sheets API** - Data source
- **Axios** - HTTP client for Razorpay API
- **Razorpay** - Payment gateway
- **Serverless-http** - Netlify functions adapter

## Security Notes

- Never commit `.env` file to Git
- Use environment variables for all sensitive data
- Rotate API keys regularly
- Use Razorpay test keys for development

## Troubleshooting

### "Could not find order number or total column"
- Ensure your Google Sheet has a header row
- Column names must contain "order number" and "total" or "amount"

### "Error reading Google Sheet"
- Verify service account email has access to the sheet
- Check that `GOOGLE_PRIVATE_KEY` includes proper line breaks

### Netlify deployment fails
- Ensure all environment variables are set in Netlify Dashboard
- Check build logs for specific errors
- Verify `netlify.toml` is in the root directory

## License

ISC
