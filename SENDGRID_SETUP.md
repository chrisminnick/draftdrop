# SendGrid Email Setup Guide

DraftDrop uses Twilio SendGrid for sending password reset emails.

## Setup Steps

### 1. Create a SendGrid Account

1. Go to [https://signup.sendgrid.com/](https://signup.sendgrid.com/)
2. Sign up for a free account (allows 100 emails/day)
3. Verify your email address

### 2. Create an API Key

1. Log in to SendGrid
2. Go to **Settings** → **API Keys**
3. Click **Create API Key**
4. Name it (e.g., "DraftDrop Production")
5. Choose **Full Access** or **Restricted Access** with Mail Send permissions
6. Click **Create & View**
7. **Copy the API key immediately** (you won't be able to see it again)

### 3. Verify Sender Identity

SendGrid requires sender verification to prevent spam.

#### Option A: Single Sender Verification (Quick)

1. Go to **Settings** → **Sender Authentication**
2. Click **Verify a Single Sender**
3. Fill in your email details (use noreply@draftdrop.app)
4. Verify the email sent to that address

#### Option B: Domain Authentication (Recommended for production)

1. Go to **Settings** → **Sender Authentication**
2. Click **Authenticate Your Domain**
3. Enter your domain (draftdrop.app)
4. Add the provided DNS records to your domain (Namecheap)
5. Wait for verification (can take up to 48 hours)

### 4. Add to Railway Environment Variables

1. Go to your Railway project dashboard
2. Click on your service
3. Go to **Variables** tab
4. Add:
   ```
   SENDGRID_API_KEY=your-actual-api-key-here
   SENDGRID_FROM_EMAIL=noreply@draftdrop.app
   ```
5. Redeploy if needed

### 5. Test Password Reset

1. Go to your login page
2. Click "Forgot Password?"
3. Enter your email
4. Check your inbox for the reset email

## Environment Variables

### Production (Railway)

```env
SENDGRID_API_KEY=SG.xxxxxxxxxxxxx
SENDGRID_FROM_EMAIL=noreply@draftdrop.app
```

### Development (Local)

Add to `server/.env`:

```env
SENDGRID_API_KEY=SG.xxxxxxxxxxxxx
SENDGRID_FROM_EMAIL=noreply@draftdrop.app
```

Or leave empty to see reset tokens in console logs:

```env
SENDGRID_API_KEY=
SENDGRID_FROM_EMAIL=noreply@draftdrop.app
```

## Troubleshooting

### Emails not sending?

1. Check that SENDGRID_API_KEY is set correctly
2. Verify sender email is authenticated in SendGrid
3. Check Railway logs for error messages
4. Ensure you haven't exceeded SendGrid's free tier limit (100/day)

### Emails going to spam?

1. Use domain authentication instead of single sender
2. Add SPF and DKIM records to your domain
3. Avoid spammy language in email content

## Free Tier Limits

- **100 emails/day** forever free
- Upgrade for more: https://sendgrid.com/pricing/

## Support

- SendGrid Docs: https://docs.sendgrid.com/
- API Reference: https://docs.sendgrid.com/api-reference/mail-send/mail-send
