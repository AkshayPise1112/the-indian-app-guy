# Email Classifier - Full-Stack Engineering Intern Assignment

A web application that allows users to log in using Google OAuth, fetch their emails from Gmail, and classify them into different categories using OpenAI GPT-4o with Langchain.js.

## Features

- 🔐 **Google OAuth Authentication** - Secure login with Google
- 📧 **Gmail Integration** - Fetch emails directly from your Gmail account
- 🤖 **AI-Powered Classification** - Uses OpenAI GPT-4o to classify emails into:
  - Important
  - Promotions
  - Social
  - Marketing
  - Spam
  - General
- 🎨 **Clean UI** - Modern, responsive interface built with Tailwind CSS
- 🔄 **Refresh Functionality** - Re-fetch and re-classify emails anytime
- ⚙️ **Configurable** - Adjust the number of emails to fetch (10-50)
- 🔒 **Privacy-Focused** - OpenAI API key stored locally in browser

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, Tailwind CSS
- **Backend**: Next.js API Routes
- **Authentication**: NextAuth.js with Google OAuth
- **Email API**: Google Gmail API
- **AI Classification**: OpenAI GPT-4o via Langchain.js
- **Language**: TypeScript

## Prerequisites

Before you begin, ensure you have the following:

- Node.js 18+ installed
- A Google Cloud Project with Gmail API enabled
- An OpenAI API key

## Setup Instructions

### 1. Clone the Repository

\`\`\`bash
git clone <your-repo-url>
cd email-classifier
\`\`\`

### 2. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 3. Google Cloud Setup

#### Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Gmail API:
   - Go to "APIs & Services" > "Library"
   - Search for "Gmail API"
   - Click "Enable"

#### Configure OAuth Consent Screen

1. Go to "APIs & Services" > "OAuth consent screen"
2. Select "External" user type
3. Fill in the required fields:
   - App name: Email Classifier
   - User support email: your email
   - Developer contact: your email
4. Add scopes:
   - `../auth/userinfo.email`
   - `../auth/userinfo.profile`
   - `https://www.googleapis.com/auth/gmail.readonly`
5. Add test users:
   - Add `theindianappguy@gmail.com`
   - Add your own email for testing

#### Create OAuth Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. Choose "Web application"
4. Configure:
   - Name: Email Classifier Web Client
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
5. Save the Client ID and Client Secret

### 4. Environment Variables

Create a `.env.local` file in the root directory:

\`\`\`bash
cp .env.example .env.local
\`\`\`

Edit `.env.local` with your credentials:

\`\`\`env
# Google OAuth Configuration
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret_here
\`\`\`

To generate a `NEXTAUTH_SECRET`, run:

\`\`\`bash
openssl rand -base64 32
\`\`\`

### 5. OpenAI API Key

Users will enter their OpenAI API key in the application. To get an API key:

1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Create a new API key
3. Copy and save it securely

### 6. Run the Application

\`\`\`bash
npm run dev
\`\`\`

The application will be available at [http://localhost:3000](http://localhost:3000)

## Usage

1. **Login**: Click "Login with Google" and authorize the application
2. **Configure API Key**: Click the "API Key" button and enter your OpenAI API key
3. **Fetch Emails**: Click "Classify Emails" to fetch and classify your emails
4. **Adjust Count**: Use the dropdown to change how many emails to fetch (10-50)
5. **Refresh**: Click "Classify Emails" again to refresh and re-classify

## Project Structure

\`\`\`
email-classifier/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts          # NextAuth configuration
│   │   ├── emails/
│   │   │   └── route.ts              # Gmail API integration
│   │   └── classify/
│   │       └── route.ts              # OpenAI classification with Langchain
│   ├── layout.tsx                    # Root layout
│   ├── page.tsx                      # Main application page
│   └── globals.css                   # Global styles
├── components/
│   ├── SessionProvider.tsx           # NextAuth session provider
│   ├── EmailList.tsx                 # Email display component
│   └── ApiKeyModal.tsx               # API key configuration modal
├── types/
│   └── next-auth.d.ts                # NextAuth type extensions
├── .env.example                      # Environment variables template
├── next.config.js                    # Next.js configuration
├── tailwind.config.js                # Tailwind CSS configuration
├── tsconfig.json                     # TypeScript configuration
├── package.json                      # Dependencies
└── README.md                         # This file
\`\`\`

## Key Features Implementation

### Authentication Flow
- Uses NextAuth.js for Google OAuth
- Requests Gmail read-only scope
- Stores access token in session for API calls

### Email Fetching
- Uses Google Gmail API to fetch user emails
- Retrieves sender, subject, snippet, and timestamp
- Configurable email count (10-50)

### Classification
- Uses Langchain.js with OpenAI GPT-4o
- Classifies emails into 6 categories
- Batch processing for efficiency
- Graceful error handling

### Data Storage
- OpenAI API key stored in localStorage
- Classified emails cached in localStorage
- No server-side data storage

## Error Handling

The application handles various error scenarios:

- **Invalid API Key**: Clear error message to check OpenAI key
- **Gmail Authorization**: Prompts re-login if token expired
- **Rate Limits**: Displays appropriate messages for API limits
- **Network Errors**: User-friendly error descriptions

## Security Considerations

- API keys stored only in browser localStorage
- No server-side storage of sensitive data
- Google OAuth with minimal required scopes
- HTTPS recommended for production

## Development

### Code Quality
- TypeScript for type safety
- Clean, modular code structure
- Comprehensive error handling
- Clear component separation

### Best Practices
- Server-side API routes for sensitive operations
- Client-side components for UI
- Proper authentication checks
- Rate limiting awareness

## Deployment Notes

For production deployment:

1. Update `NEXTAUTH_URL` to your production domain
2. Add production URL to Google OAuth authorized URIs
3. Enable HTTPS
4. Consider implementing server-side API key storage
5. Add proper logging and monitoring

## Troubleshooting

### "Gmail authorization expired"
- Logout and login again to refresh tokens

### "Invalid OpenAI API key"
- Verify your API key is correct
- Check OpenAI account has sufficient credits

### "No emails found"
- Ensure Gmail account has emails
- Check Gmail API is enabled in Google Cloud

### Authentication Issues
- Verify test users are added in OAuth consent screen
- Check redirect URIs match exactly
- Clear browser cookies and try again


