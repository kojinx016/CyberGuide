# Environment Variables Setup for Google OAuth Integration

## Backend Environment Variables

Create a `.env` file in the root directory with the following:

```bash
# Database
MONGODB_URI=mongodb://localhost:27017/cyber-sentinel

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=cyber-sentinel-super-secret-key-2026

# Session
SESSION_SECRET=cyber-sentinel-session-secret-2026

# Google OAuth
GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET=YOUR_GOOGLE_CLIENT_SECRET
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

## Frontend Environment Variables

Create a `.env.local` file in the root directory with:

```bash
VITE_GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID
```

## Getting Your Google OAuth Credentials

### Step 1: Create a Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable the **Google+ API**

### Step 2: Create OAuth 2.0 Credentials
1. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
2. Choose "Web application"
3. Add authorized redirect URIs:
   - `http://localhost:5000/api/auth/google/callback` (Development)
   - `YOUR_PRODUCTION_URL/api/auth/google/callback` (Production)
4. Add authorized JavaScript origins:
   - `http://localhost:5173` (Frontend Dev)
   - `http://localhost:5000` (Backend)
   - Your production domain

### Step 3: Download Credentials
1. Copy your **Client ID** and **Client Secret**
2. Add them to your `.env` file

## Running the Application

### Install Dependencies

**Backend:**
```bash
cd server
npm install
```

**Frontend:**
```bash
npm install
```

### Start Both Servers

```bash
npm run dev:all
```

Or start separately:

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

## Testing Google Login

1. Open http://localhost:5173 in your browser
2. Go to `/login` (User Login)
3. Click the Google Sign-In button
4. Authenticate with your Google account
5. You should be redirected to `/dashboard` after successful login

## Troubleshooting

### "Invalid Client" Error
- Verify your Google Client ID is correct
- Check that the redirect URI matches exactly in Google Cloud Console
- Ensure CORS is properly configured on the backend

### Google Button Not Showing
- Check console for errors
- Verify `VITE_GOOGLE_CLIENT_ID` is set in `.env.local`
- Make sure the GoogleOAuthProvider is wrapping your app

### Login Fails
- Check backend logs at http://localhost:5000/api/health
- Verify MongoDB is running and connected
- Ensure JWT_SECRET is set

## Database Schema Updates

The User model has been updated with:
- `googleId`: Stores Google's unique user ID
- `loginProvider`: Indicates login method ('local' or 'google')
- `password`: Made optional for social login users
- `username`: Made optional for Google users (auto-generated)

Social login users can later set a username/password if they want traditional login functionality.
