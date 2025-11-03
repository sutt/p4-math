# Development Guide

## Local Development Setup

### Firebase Local Emulators

The project uses Firebase Local Emulators for development to avoid hitting production services.

**Emulator Ports:**
- Auth: `localhost:9099`
- Functions: `localhost:5001`
- Storage: `localhost:9199`
- Emulator UI: `localhost:4000`

**Start Emulators:**
```bash
firebase emulators:start
```

The emulator UI at `http://localhost:4000` provides:
- Auth user management
- Function logs
- Storage file browser

### Frontend Development

```bash
cd frontend
npm run dev
```

Frontend runs at `http://localhost:5173` (Vite default)

**Hot Reload:** Changes to React components reload automatically.

### Functions Development

**Watch Mode (recommended):**
```bash
cd functions
npm run build:watch
```

This rebuilds TypeScript automatically on changes. The emulator will hot-reload the functions.

**Manual Build:**
```bash
cd functions
npm run build
```

### Environment Variables

#### Frontend (.env.local)

```env
# Firebase Config
VITE_FIREBASE_API_KEY=demo-api-key
VITE_FIREBASE_AUTH_DOMAIN=p4-math-dev.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=p4-math-dev
VITE_FIREBASE_STORAGE_BUCKET=p4-math-dev.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef

# Use emulators for local dev
VITE_USE_EMULATORS=true
```

#### Functions (.env)

```env
OPENAI_API_KEY=sk-your-actual-openai-key
NODE_ENV=development
```

**Note:** OpenAI API calls from emulators hit the real API. Use a test key or monitor usage.

## Testing

### Manual Testing

1. Start emulators: `firebase emulators:start`
2. Start frontend: `cd frontend && npm run dev`
3. Open `http://localhost:5173`
4. Test features using the test dataset in `functions/tests/fixtures/`

### Unit Tests (Future)

```bash
# Frontend tests
cd frontend
npm test

# Functions tests
cd functions
npm test
```

## Debugging

### Frontend Debugging

1. Open browser DevTools (F12)
2. Check Console for errors
3. Network tab shows Firebase API calls
4. React DevTools extension helpful for component state

### Functions Debugging

1. View logs in Emulator UI: `http://localhost:4000`
2. Or watch terminal running emulators
3. Add `console.log()` statements (they appear in emulator logs)
4. Use Functions shell for direct testing:
```bash
cd functions
npm run shell
```

### Common Issues

**Emulator won't start:**
- Check if ports 9099, 5001, 9199, 4000 are available
- Kill any hanging processes: `lsof -ti:5001 | xargs kill`

**Functions not updating:**
- Restart emulators
- Clear `functions/lib/` and rebuild
- Check for TypeScript errors: `cd functions && npm run build`

**Frontend can't connect to emulators:**
- Verify `VITE_USE_EMULATORS=true` in `.env.local`
- Check Firebase initialization code connects to emulators

**OpenAI API errors:**
- Verify API key in `functions/.env`
- Check API usage/quota at https://platform.openai.com/usage
- Test API key with curl

## Project Phases

Development follows these phases (see `.devdocs/starter/starter-tasks.md`):

- **Phase 0**: Environment Setup ✅
- **Phase 1**: Core Infrastructure (Day 1)
- **Phase 2**: AI Integration (Day 2)
- **Phase 3**: Socratic Dialogue (Day 3)
- **Phase 4**: Math Rendering (Day 4)
- **Phase 5**: Deployment (Day 5)

## Code Style

- **TypeScript**: Strict mode enabled
- **Formatting**: Use Prettier (auto-format on save recommended)
- **Linting**: ESLint configured
- **Naming**:
  - Components: PascalCase (`ChatContainer.tsx`)
  - Hooks: camelCase with `use` prefix (`useChat.ts`)
  - Utilities: camelCase (`latex.ts`)

## Git Workflow

```bash
# Create feature branch
git checkout -b feature/your-feature

# Make changes and commit
git add .
git commit -m "feat: add feature description"

# Push and create PR
git push origin feature/your-feature
```

## Deployment

See main README for deployment instructions.

**Production checklist:**
- [ ] Update environment variables for production
- [ ] Test with production Firebase project
- [ ] Build frontend: `npm run build:frontend`
- [ ] Build functions: `npm run build:functions`
- [ ] Deploy: `firebase deploy`
- [ ] Configure custom domain CORS
- [ ] Test production deployment

## Resources

- [Firebase Emulator Suite](https://firebase.google.com/docs/emulator-suite)
- [Vite Documentation](https://vitejs.dev/)
- [Vercel AI SDK](https://sdk.vercel.ai/docs)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference)
- [KaTeX Documentation](https://katex.org/docs/api.html)
