# Firebase Setup Guide for CodeReady AI

## 1. Firebase Project Setup

Your Firebase project is already created:
- **Project ID**: `codereadyai-48899`
- **API Key**: `AIzaSyAuOm41VCuid026sm4cAXOpxsZdHCU3l4E`

## 2. Enable Firebase Services

Go to [Firebase Console](https://console.firebase.google.com/) and enable:

### Authentication
1. Go to **Build** → **Authentication**
2. Click **Get Started**
3. Enable these sign-in methods:
   - **Email/Password**
     - Click on "Email/Password"
     - Toggle on "Enable"
     - Check "Email link (passwordless sign-in)" (optional)
   
   - **Google**
     - Click on "Google"
     - Toggle on "Enable"
     - Set Project Support Email (auto-filled)
   
   - **GitHub**
     - Click on "GitHub"
     - Toggle on "Enable"
     - You'll need GitHub OAuth credentials (see below)

### Firestore Database
1. Go to **Build** → **Firestore Database**
2. Click **Create database**
3. Choose location closest to your users
4. Start in **Production mode**
5. Click **Create**

### Storage (Optional, for file uploads)
1. Go to **Build** → **Storage**
2. Click **Get started**
3. Choose location matching Firestore
4. Click **Done**

## 3. Setup GitHub OAuth

### 3.1 Create GitHub OAuth Application
1. Go to [GitHub Settings → Developer settings → OAuth Apps](https://github.com/settings/developers)
2. Click **New OAuth App**
3. Fill in:
   - **Application name**: `CodeReady AI`
   - **Homepage URL**: `http://localhost:3000` (or your production URL)
   - **Authorization callback URL**: `http://localhost:3000/auth/github/callback`
4. Copy **Client ID** and **Client Secret**

### 3.2 Add to .env.local
```
NEXT_PUBLIC_GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID
GITHUB_CLIENT_ID=YOUR_GITHUB_CLIENT_ID
GITHUB_CLIENT_SECRET=YOUR_GITHUB_CLIENT_SECRET
```

## 4. Setup Google OAuth

### 4.1 Get Google Client ID
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Go to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth 2.0 Client ID**
5. Choose **Web application**
6. Add authorized JavaScript origins:
   - `http://localhost:3000`
   - Your production domain
7. Add authorized redirect URIs:
   - `http://localhost:3000`
   - Your production domain
8. Copy **Client ID**

### 4.2 Add to .env.local
```
NEXT_PUBLIC_GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID
```

## 5. Firestore Security Rules

Go to **Firestore Database** → **Rules** and use these rules:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Only authenticated users can access their own data
    match /analyses/{document=**} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
    }

    // Allow user profiles
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 6. Environment Variables

Update your `.env.local` with all the keys:

```env
# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyAuOm41VCuid026sm4cAXOpxsZdHCU3l4E
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=codereadyai-48899.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=codereadyai-48899
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=codereadyai-48899.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=353828467988
NEXT_PUBLIC_FIREBASE_APP_ID=1:353828467988:web:f53641919dd34963583e01
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-BCD3CY3KJH

# OAuth Providers
NEXT_PUBLIC_GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID
GITHUB_CLIENT_ID=YOUR_GITHUB_CLIENT_ID
GITHUB_CLIENT_SECRET=YOUR_GITHUB_CLIENT_SECRET

# AI
ANTHROPIC_API_KEY=sk-r1AKMPzaBmhjLUNvk1yivW6lFYvyEPcx8zZgJlMFm30poc51
```

## 7. Test the Setup

1. Restart your development server: `npm run dev`
2. Navigate to `http://localhost:3000/login`
3. Test all three authentication methods:
   - Email/Password (Create new account first)
   - Google OAuth
   - GitHub OAuth

## 8. Deployment Notes

For production:
- Update OAuth redirect URIs to your production domain
- Update Firestore rules if needed
- Enable HTTPS
- Set up custom domain in Firebase

## 9. Troubleshooting

### Firebase not initializing
- Check all environment variables are set
- Verify API key is correct
- Clear browser cache and restart server

### OAuth sign-in failing
- Check callback URLs in OAuth provider settings
- Verify Client ID/Secret is correct
- Check browser console for errors

### Firestore permission denied
- Check security rules are properly set
- Verify user is authenticated
- Check userId matches in Firestore document

## 10. MCP Server Integration

To integrate with your MCP server from yesterday:
- Set up API endpoints in `src/app/api/`
- Use Firestore service for database operations
- Pass authentication context to MCP server
