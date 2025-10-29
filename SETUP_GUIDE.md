# Quick Setup Guide

Follow these steps to get the Email Classifier running:

## 1. Install Dependencies
\`\`\`bash
npm install
\`\`\`

## 2. Set Up Google Cloud (Critical!)

### Enable Gmail API
1. Go to https://console.cloud.google.com/
2. Create or select a project
3. Go to "APIs & Services" > "Library"
4. Search "Gmail API" and click Enable

### Create OAuth Credentials
1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. If needed, configure OAuth consent screen first:
   - Choose "External"
   - Fill in app name and contact emails
   - Add test user: `theindianappguy@gmail.com` and your email
   - Add scopes: `userinfo.email`, `userinfo.profile`, and `https://www.googleapis.com/auth/gmail.readonly`
4. For OAuth client:
   - Type: Web application
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
5. Copy Client ID and Client Secret

## 3. Configure Environment Variables

Create `.env.local` file:
\`\`\`bash
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=run_openssl_rand_base64_32
\`\`\`

Generate NEXTAUTH_SECRET:
\`\`\`bash
openssl rand -base64 32
\`\`\`

## 4. Get OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Create a new key
3. Save it - you'll enter it in the app

## 5. Run the App

\`\`\`bash
npm run dev
\`\`\`

Visit http://localhost:3000

## 6. Use the App

1. Click "Login with Google"
2. Authorize Gmail access
3. Click "API Key" button and enter your OpenAI key
4. Click "Classify Emails"

## Common Issues

**"Redirect URI mismatch"**
- Make sure redirect URI in Google Cloud exactly matches: `http://localhost:3000/api/auth/callback/google`

**"Access blocked"**
- Add your email as a test user in OAuth consent screen

**"Gmail authorization expired"**
- Logout and login again

**"Invalid OpenAI key"**
- Double-check the key from OpenAI platform
- Ensure you have credits in your account

## Test User Access

Remember to add `theindianappguy@gmail.com` as a test user in Google Cloud Console!

## Need Help?

Check the full README.md for detailed documentation.
