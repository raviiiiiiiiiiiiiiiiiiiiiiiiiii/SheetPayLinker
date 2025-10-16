# Overview

This is a payment gateway integration system that connects Google Sheets with Razorpay to automate payment link generation. The application reads order data from Google Sheets, looks up orders via URL parameters, and generates corresponding Razorpay payment links. It's designed to run as a serverless application on Netlify with both local development and production deployment support.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Application Type
**Serverless Express Application** - The system is built using Express.js and deployed as a Netlify serverless function. This dual-mode architecture supports both local development (traditional Express server) and production deployment (serverless functions).

**Rationale**: Serverless architecture eliminates server management overhead and provides automatic scaling. The serverless-http adapter allows the same Express application to run in both environments without code duplication.

## Frontend Architecture
**Static HTML with Client-Side Rendering** - The frontend is a single-page static HTML file served from the `public` directory with embedded CSS and minimal JavaScript.

**Design Pattern**: The application uses URL query parameters (`?order=%231091`) to pass order information from external sources (likely email links or other systems) to trigger payment link generation.

**Pros**: Simple deployment, no build process required, fast loading times
**Cons**: Limited interactivity, requires page refresh for updates

## Backend Architecture
**Express.js with Dual Entry Points**:
- `server.js` - Traditional Express server for local development (port 5000)
- `netlify/functions/server.js` - Serverless function wrapper for production

**Code Reuse Strategy**: Both entry points contain nearly identical business logic for order processing and payment link generation, suggesting the core logic could be extracted into shared modules.

## Data Flow Pattern
**Pull-based Order Lookup**:
1. User receives link with order parameter
2. Frontend captures order number from URL
3. Backend queries Google Sheets for order details
4. System generates Razorpay payment link
5. User redirected to payment gateway

**Alternative Considered**: Push-based webhooks from Google Sheets (rejected due to simplicity requirements and Netlify's serverless constraints)

## Authentication & Authorization
**Service Account Authentication** - Google Sheets access uses OAuth 2.0 service account credentials stored as environment variables (client email and private key).

**Security Pattern**: Credentials are injected at runtime via environment variables, never committed to repository. The `.env.example` file provides a template without sensitive data.

**Razorpay Authentication**: Uses Basic authentication with API key/secret pair. Credentials are Base64-encoded and sent in Authorization header. Payment links are created via POST to `https://api.razorpay.com/v1/payment_links` with amount in paise (INR × 100).

## Error Handling Strategy
The application implements comprehensive error handling for:
- Missing order parameters in URL (user-friendly error page)
- Order not found in Google Sheets (dedicated "Order Not Found" page)
- Google Sheets API access errors (logged and generic error shown)
- Razorpay API failures (logged with response data for debugging)
- Invalid column detection in sheet headers
- All errors display user-friendly HTML pages instead of raw error messages

# External Dependencies

## Third-Party Services

### Google Sheets API (googleapis ^163.0.0)
- **Purpose**: Primary data source for order information
- **Authentication**: OAuth 2.0 service account
- **Scope**: Read-only access (`spreadsheets.readonly`)
- **Sheet ID**: Hardcoded as `1sBszz9zphrpEDOG0Rxj5WMQNA-mftaeynNf5HV5vujA`
- **Data Structure**: Expects headers in first row with columns for "order number" and "total/amount"

### Razorpay Payment Gateway
- **Purpose**: Payment link generation and transaction processing
- **Integration**: HTTP API via axios
- **Configuration**: API credentials stored in environment variables

### Netlify Platform
- **Purpose**: Serverless hosting and deployment
- **Function Runtime**: Node.js serverless functions
- **Static Hosting**: Serves `public/` directory
- **Configuration**: Defined in `netlify.toml`

## NPM Dependencies

### Core Dependencies
- **express** (^5.1.0): Web framework for routing and middleware
- **serverless-http** (^4.0.0): Adapter for running Express in serverless environments
- **axios** (^1.12.2): HTTP client for Razorpay API calls
- **googleapis** (^163.0.0): Official Google APIs client library
- **dotenv** (^17.2.3): Environment variable management (dev only)

### Key Architectural Decision
**Express 5.x**: Uses the latest major version which includes breaking changes from v4. This choice provides better async/await support and improved error handling but may limit compatibility with some middleware.

## Environment Configuration

**Required Variables**:
- `GOOGLE_CLIENT_EMAIL`: Service account email for Sheets API
- `GOOGLE_PRIVATE_KEY`: Service account private key (newline-escaped)
- `GOOGLE_SHEET_ID`: Target spreadsheet identifier (currently hardcoded)
- `RAZORPAY_KEY_ID`: Razorpay API key identifier
- `RAZORPAY_KEY_SECRET`: Razorpay API secret key
- `PORT`: Server port (defaults to 5000 for local development)

**Deployment Note**: Netlify automatically provides environment variables to serverless functions, while local development uses dotenv to load from `.env` file.