# Security Policy

## Overview

This document outlines the security practices and secret management approach for the P4-Math project.

## Sensitive Data Management

### API Keys and Secrets

This project uses the following sensitive credentials:

1. **OpenAI API Key** - For AI tutoring and image processing
2. **Firebase Configuration** - For authentication, storage, and cloud functions

### ✅ Security Best Practices Implemented

#### 1. Environment Variables
All sensitive data is stored in environment variables, **never** hardcoded in source code:

**Backend (Cloud Functions)**
```bash
# functions/.env (local development only - NOT committed)
OPENAI_API_KEY=sk-your-actual-key
```

**Frontend**
```bash
# frontend/.env.local (local development only - NOT committed)
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
# ... other Firebase config
```

#### 2. Example Files
Template files with placeholder values are provided:
- `functions/.env.example` - Backend environment template
- `frontend/.env.local.example` - Frontend environment template

**These example files are safe to commit** as they contain only placeholders.

#### 3. .gitignore Protection
The following patterns are excluded from version control:

**Root .gitignore:**
```
.env
.env.local
.env.development.local
.env.test.local
.env.production.local
*.local
```

**Functions .gitignore:**
```
.env
.env.*
!.env.example
```

**Frontend .gitignore:**
```
.env
.env.*
!.env.local.example
!.env.example
```

#### 4. Production Secrets (Firebase)
For production deployment, secrets are managed via Firebase Secret Manager:

```bash
# Set secret
firebase functions:secrets:set OPENAI_API_KEY

# Verify secret
firebase functions:secrets:access OPENAI_API_KEY

# List all secrets
firebase functions:secrets:list
```

The Cloud Function imports secrets using:
```typescript
import { defineSecret } from 'firebase-functions/params';
const openaiApiKey = defineSecret('OPENAI_API_KEY');
```

#### 5. Secure Logging
API keys are sanitized before logging using the `sanitizeApiKey()` function:
```typescript
// Shows: sk-xxxxx...yyyy (first 7 and last 4 characters)
sanitizeApiKey(apiKey)
```

## Setting Up Secrets

### Local Development

1. Copy example files:
```bash
cp functions/.env.example functions/.env
cp frontend/.env.local.example frontend/.env.local
```

2. Add your actual credentials to the `.env` files (these are git-ignored)

3. Start the emulators:
```bash
firebase emulators:start
```

### Production Deployment

1. Set the OpenAI API key as a Firebase secret:
```bash
firebase functions:secrets:set OPENAI_API_KEY
```

2. Update frontend environment variables in your hosting provider or build configuration

3. Deploy:
```bash
npm run deploy
```

## Reporting Security Issues

If you discover a security vulnerability, please report it by:

1. **Do NOT** open a public GitHub issue
2. Contact the repository maintainers through GitHub's Security Advisories feature
3. Include detailed information about the vulnerability
4. Allow time for the issue to be addressed before public disclosure

To report via GitHub Security Advisories:
- Go to the repository's Security tab
- Click "Report a vulnerability"
- Fill out the private vulnerability report form

## Security Checklist for Contributors

Before committing code:

- [ ] No API keys or secrets in source code
- [ ] All secrets loaded from environment variables
- [ ] `.env` files are git-ignored
- [ ] Only `.env.example` files with placeholders are committed
- [ ] No sensitive data in log statements
- [ ] API keys are sanitized if logged
- [ ] Dependencies are up to date and free of known vulnerabilities

## Additional Resources

- [Firebase Security Documentation](https://firebase.google.com/docs/functions/config-env)
- [OpenAI API Best Practices](https://platform.openai.com/docs/guides/production-best-practices)
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)

## Audit History

- **2025-11-05**: Initial security audit completed - No sensitive data exposure found
  - Verified no hardcoded secrets in source code or git history
  - Enhanced .gitignore files for better protection
  - Created security documentation
