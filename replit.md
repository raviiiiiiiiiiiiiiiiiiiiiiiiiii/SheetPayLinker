# Razorpay Payment Gateway with Google Sheets

## Overview

This is a serverless payment redirector that integrates Google Sheets with Razorpay. The application takes an order number from a URL query parameter, looks up the order details in a Google Sheet, creates a Razorpay payment link, and redirects the user to complete payment. There is no UI - it functions purely as a redirect service.

**Key Features:**
- URL-based order lookup (e.g., `?order=1091` or `?order=%231091`)
- Google Sheets integration for order data retrieval
- Razorpay payment link generation
- Automatic redirect to payment gateway

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Deployment Architecture

**Dual Runtime Support:**
- **Local Development:** Express.js server running on Node.js (server.js)
- **Production:** Netlify serverless functions (netlify/functions/server.js)

The application uses a dual-entry approach where the same core logic is packaged differently for local vs. cloud environments. This allows developers to test the full flow locally before deploying to Netlify's serverless infrastructure.

**Rationale:** Netlify Functions require serverless-http wrapper, while local development benefits from standard Express. Maintaining separate entry points keeps both environments simple and optimized.

### Data Flow Pattern

**Request → Lookup → Create Payment → Redirect**

1. User hits endpoint with order query parameter
2. Order number is sanitized (removes `#` prefix if present)
3. Google Sheets API lookup finds matching order
4. Razorpay payment link is generated with order amount
5. User is redirected to Razorpay checkout

**Design Decision:** No intermediate UI or confirmation page. The redirect happens immediately after successful lookup, minimizing friction in the payment flow.

### Authentication Architecture

**Service Account Model:**
- Google Sheets access uses service account authentication (OAuth 2.0)
- Razorpay uses API key/secret pair for payment link creation
- All credentials managed via environment variables

**Security Considerations:**
- Private keys stored as environment variables with proper escaping
- Read-only access to Google Sheets (`.readonly` scope)
- No client-side credentials exposure (serverless backend only)

### Google Sheets Integration

**Dynamic Column Detection:**
The system doesn't hardcode column positions. Instead, it:
1. Reads the header row
2. Searches for columns containing "order" + "number" for order ID
3. Searches for columns containing "total" or "amount" for payment amount

**Pros:**
- Flexible sheet structure (columns can be reordered)
- Works with different column naming conventions

**Cons:**
- Requires consistent keyword usage in headers
- No validation of data types or formats

### Payment Gateway Integration

**Razorpay Payment Links API:**
- Creates unique payment links on-demand per order
- Amount specified in paise (Indian currency subunit)
- Uses Basic Authentication (API key:secret encoded in base64)

**Alternative Considered:** Direct Razorpay checkout integration was considered but rejected in favor of payment links for simplicity - no frontend SDK required.

### Error Handling Strategy

The application appears to use implicit error handling:
- Google Sheets API failures return null
- Missing orders return null
- Invalid credentials would fail at auth level

**Note:** The repository files are incomplete (server.js and netlify/functions/server.js are truncated), so the full error handling and response patterns are not visible in the provided code.

## External Dependencies

### Third-Party Services

1. **Google Sheets API (googleapis package v163.0.0)**
   - Purpose: Order data storage and retrieval
   - Authentication: Service account with read-only access
   - API Version: v4
   - Scope: `https://www.googleapis.com/auth/spreadsheets.readonly`

2. **Razorpay Payment Gateway**
   - Purpose: Payment link generation and processing
   - Authentication: API key + secret (Basic Auth)
   - Integration Method: REST API via axios

3. **Netlify Functions**
   - Purpose: Serverless hosting platform
   - Runtime: Node.js with serverless-http wrapper
   - Configuration: netlify.toml auto-detection

### NPM Dependencies

**Core Runtime:**
- `express` (v5.1.0) - Web framework for both local and serverless
- `serverless-http` (v4.0.0) - Express to serverless function adapter
- `dotenv` (v17.2.3) - Environment variable management

**API Clients:**
- `googleapis` (v163.0.0) - Google Sheets API client
- `axios` (v1.12.2) - HTTP client for Razorpay API calls

### Environment Configuration

**Required Environment Variables:**
- `GOOGLE_CLIENT_EMAIL` - Service account email
- `GOOGLE_PRIVATE_KEY` - Service account private key (requires `\n` escaping)
- `RAZORPAY_KEY_ID` - Razorpay API key
- `RAZORPAY_KEY_SECRET` - Razorpay API secret
- `PORT` - Local server port (optional, defaults to 5000)

### Data Storage

**Google Sheets as Database:**
- Spreadsheet ID: `1sBszz9zphrpEDOG0Rxj5WMQNA-mftaeynNf5HV5vujA` (hardcoded)
- Sheet Name: `Sheet1`
- Range: `A:Z` (full sheet read)
- No write operations (read-only integration)

**Limitations:**
- No database transactions or ACID guarantees
- Rate limits based on Google Sheets API quotas
- No built-in indexing (linear search through rows)