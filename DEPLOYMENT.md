# Deployment Guide

## Prerequisites

1. Firebase project created and configured in `.firebaserc`
2. Firebase CLI installed: `npm install -g firebase-tools`
3. Logged in to Firebase: `firebase login`
4. OpenAI API key ready

## Important: Production vs Development Configuration

### Frontend Environment Variables

**For Production Deployment:**
- Set `VITE_USE_EMULATORS=false` in `frontend/.env.local` before building
- This ensures the app connects to production Firebase services, not localhost

**For Local Development:**
- Set `VITE_USE_EMULATORS=true` in `frontend/.env.local`
- Or use `frontend/.env.development.local` which automatically sets this for `npm run dev`

### Backend Logging Configuration

The Functions backend has a verbose logging toggle controlled by the `ENABLE_VERBOSE_LOGGING` environment variable.

**Production (default):** Verbose logging is **OFF** to reduce costs and log volume
**Development/Debugging:** Enable verbose logging to see detailed information

To enable verbose logging in production:
```bash
firebase functions:config:set logging.verbose="true"
firebase deploy --only functions
```

**What verbose logging includes:**
- Vision API URL type (base64 vs public URL) - **Important for verifying deployment works correctly**
- Base64 image sizes
- Full Vision API responses
- OpenAI API key status checks (sanitized)
- Detailed chat request information
- Conversation history details

**To disable verbose logging (recommended for production):**
```bash
firebase functions:config:unset logging.verbose
```

**Check current configuration:**
```bash
firebase functions:config:get
```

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

### 5.1 Check Functions Deployment

1. **Check Functions**:
   - Go to Firebase Console → Functions
   - Verify `chat` function is deployed
   - Check that OPENAI_API_KEY secret is attached

### 5.2 Verify Vision API is Using Public URLs (Not Base64)

After deploying, test image upload and check logs to confirm production is using public URLs:

```bash
# View recent function logs
firebase functions:log --only chat --limit 50

# Or view in Firebase Console
# Go to: Firebase Console → Functions → chat → Logs tab
```

**Look for this log entry:**
```
Vision API request method
{
  "urlType": "public_url",
  "isBase64": false,
  "urlPreview": "https://firebasestorage.googleapis.com/..."
}
```

**What you should see:**
- ✅ `urlType: "public_url"` - Production is correctly using HTTPS URLs
- ✅ `isBase64: false` - Not converting to base64 (more efficient)
- ✅ URL starts with `https://firebasestorage.googleapis.com`

**What you should NOT see:**
- ❌ `urlType: "localhost_base64"` - Would indicate emulator mode
- ❌ `urlPreview: "data:image/...;base64,..."` - Would indicate base64 encoding

### 5.3 Verify OpenAI API Key

Check logs for OpenAI initialization:

```bash
firebase functions:log --only chat | grep "OpenAI"
```

**Expected output:**
```
OpenAI client initialized successfully
```

**If you see errors:**
- `OPENAI_API_KEY is missing` → Secret not configured (see Step 1)
- `OPENAI_API_KEY appears invalid` → Check secret value
- API key errors → Check OpenAI account credits at https://platform.openai.com/usage

### 5.4 View Vision API Extraction Results

When verbose logging is enabled, you can see what was extracted from uploaded images:

```bash
# View most recent Vision extraction with LaTeX
firebase functions:log --only chat --lines 100 | grep -A 3 "Vision extraction details"

# View just the extracted LaTeX
firebase functions:log --only chat --lines 100 | grep "extractedLatex"

# View all Vision processing logs
firebase functions:log --only chat --lines 100 | grep "Vision"
```

**Expected output with verbose logging enabled:**
```
Vision extraction details
{
  "extractedText": "2x + 5 = 13",
  "extractedLatex": "2x + 5 = 13",
  "confidence": "high",
  "problemType": "linear"
}
```

**Useful log grep patterns:**
```bash
# Check URL type being used (base64 vs public URL)
firebase functions:log --only chat --lines 50 | grep "urlType"

# Check for any Vision errors
firebase functions:log --only chat --lines 100 | grep -i "vision.*error"

# View full Vision processing flow for last request
firebase functions:log --only chat --lines 20

# Continuously watch new logs (live tail)
firebase functions:log --only chat
```

**Alternative: View in Firebase Console**
Go to: Firebase Console → Functions → chat function → Logs tab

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
