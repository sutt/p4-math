# Deployment Guide

## Prerequisites

1. Firebase project created and configured in `.firebaserc`
2. Firebase CLI installed: `npm install -g firebase-tools`
3. Logged in to Firebase: `firebase login`
4. OpenAI API key ready

## Step 1: Set Up Secrets

Set the OpenAI API key as a Firebase secret:

```bash
firebase functions:secrets:set OPENAI_API_KEY
```

When prompted, paste your OpenAI API key (starts with `sk-proj-...`)

To verify the secret was set:
```bash
firebase functions:secrets:access OPENAI_API_KEY
```

## Step 2: Build Frontend for Production

```bash
cd frontend
npm run build
```

This creates optimized files in `frontend/dist/`

## Step 3: Build Functions

```bash
cd ../functions
npm run build
```

This compiles TypeScript to JavaScript in `functions/lib/`

## Step 4: Deploy

### Option A: Deploy Everything
```bash
cd ..
firebase deploy
```

### Option B: Deploy Specific Services
```bash
# Deploy only functions
firebase deploy --only functions

# Deploy only hosting
firebase deploy --only hosting

# Deploy functions and hosting
firebase deploy --only functions,hosting
```

## Step 5: Verify Deployment

1. **Check Functions**:
   - Go to Firebase Console → Functions
   - Verify `chat` function is deployed
   - Check that OPENAI_API_KEY secret is attached

2. **Check Hosting**:
   - Visit your Firebase hosting URL: `https://your-project-id.web.app`
   - Test the chat functionality
   - Verify authentication works

3. **Test the Application**:
   - Try sending a math problem
   - Verify Socratic responses come back
   - Test auth (sign up/login)

## Troubleshooting

### Functions fail to deploy
- Check that secrets are set: `firebase functions:secrets:list`
- Verify build succeeded: `cd functions && npm run build`
- Check logs: `firebase functions:log`

### Hosting shows old version
- Clear browser cache (Ctrl+Shift+R)
- Verify build succeeded: `cd frontend && npm run build`
- Check Firebase Console → Hosting for deployment status

### CORS errors
- Ensure firebase.json has correct rewrites
- Check that frontend is accessing correct Firebase project
- Verify `.env.local` doesn't have `VITE_USE_EMULATORS=true` for production builds

### OpenAI API errors
- Verify secret is accessible: `firebase functions:secrets:access OPENAI_API_KEY`
- Check function logs: `firebase functions:log --only chat`
- Verify you have API credits: https://platform.openai.com/usage

## Production Environment Variables

For production deployment, create `frontend/.env.production.local`:

```bash
# These should match your Firebase project
VITE_FIREBASE_API_KEY=<from Firebase Console>
VITE_FIREBASE_AUTH_DOMAIN=<project-id>.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=<project-id>
VITE_FIREBASE_STORAGE_BUCKET=<project-id>.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=<from Firebase Console>
VITE_FIREBASE_APP_ID=<from Firebase Console>

# Do NOT set VITE_USE_EMULATORS for production
```

## Rollback

If deployment has issues:

```bash
# View deployment history
firebase hosting:channel:list

# Rollback to previous version
firebase hosting:clone SOURCE_SITE_ID:SOURCE_CHANNEL_ID TARGET_SITE_ID:live
```

## Monitoring

- **Function logs**: `firebase functions:log`
- **Usage**: Firebase Console → Functions → Usage tab
- **Errors**: Firebase Console → Functions → Logs tab
- **OpenAI Usage**: https://platform.openai.com/usage

## Cost Optimization

- Set up billing alerts in Google Cloud Console
- Monitor OpenAI API usage
- Consider caching common responses
- Implement rate limiting if needed
