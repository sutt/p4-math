# Task List: P4-Math AI Tutor (Starter Epic)

## Task Organization

Tasks are organized by:
- **Phase**: Logical grouping of related work
- **Priority**: P0 (Critical), P1 (High), P2 (Medium), P3 (Low)
- **Blockers**: Dependencies that must be completed first

## Phase 0: Environment Setup & Infrastructure

### 0.1 Development Environment Setup
**Priority**: P0
**Blockers**: None
**Estimated Time**: 2-3 hours

- [ ] Install Node.js 18+ and npm/yarn
- [ ] Install Firebase CLI: `npm install -g firebase-tools`
- [ ] Install VS Code extensions (optional):
  - ESLint
  - Prettier
  - Firebase Explorer
- [ ] Verify git is configured
- [ ] Clone/initialize repository

### 0.2 Firebase Project Setup
**Priority**: P0
**Blockers**: 0.1
**Estimated Time**: 1-2 hours

- [ ] Create Firebase project in console (https://console.firebase.google.com)
- [ ] Enable Firebase Authentication
  - Enable Anonymous sign-in
  - Enable Email/Password authentication
- [ ] Enable Firebase Storage
- [ ] Enable Firebase Functions
- [ ] Initialize Firebase in project: `firebase init`
  - Select Functions, Storage, Hosting, Emulators
  - Choose TypeScript for Functions
  - Configure emulators (Auth, Functions, Storage)
- [ ] Create `.firebaserc` with project configuration
- [ ] Create `firebase.json` with emulator settings

### 0.3 Firebase Local Emulator Setup
**Priority**: P0
**Blockers**: 0.2
**Estimated Time**: 1 hour

- [ ] Install Firebase emulators: `firebase init emulators`
- [ ] Configure emulator ports:
  - Auth: 9099
  - Functions: 5001
  - Storage: 9199
- [ ] Create emulator start script in package.json
- [ ] Test emulator startup: `firebase emulators:start`
- [ ] Verify emulator UI accessible at http://localhost:4000
- [ ] Create seed data scripts (if needed)

### 0.4 Frontend Project Initialization
**Priority**: P0
**Blockers**: 0.1
**Estimated Time**: 1 hour

- [ ] Create Vite + React + TypeScript project:
  ```bash
  npm create vite@latest frontend -- --template react-ts
  ```
- [ ] Install core dependencies:
  - `firebase`
  - `react-katex`
  - `katex` (peer dependency)
- [ ] Install dev dependencies:
  - `@types/node`
  - `eslint`
  - `prettier`
- [ ] Configure TypeScript (tsconfig.json)
- [ ] Configure Vite (vite.config.ts)
- [ ] Set up project structure (folders: components, hooks, services, types, utils)
- [ ] Create environment variables file (.env.local)

### 0.5 Backend Functions Project Setup
**Priority**: P0
**Blockers**: 0.2
**Estimated Time**: 1 hour

- [ ] Navigate to functions directory
- [ ] Install dependencies:
  - `firebase-functions`
  - `firebase-admin`
  - `openai`
  - `ai` (Vercel AI SDK)
  - `zod`
  - `mathjs`
- [ ] Configure TypeScript for functions
- [ ] Set up project structure (folders: tutor, vision, validation, api)
- [ ] Create environment variables configuration
- [ ] Set OpenAI API key: `firebase functions:config:set openai.key="sk-..."`

### 0.6 OpenAI API Setup
**Priority**: P0
**Blockers**: None
**Estimated Time**: 30 minutes

- [ ] Create OpenAI account (if needed)
- [ ] Generate API key
- [ ] Test API access with curl or Postman
- [ ] Add API key to Firebase Functions config
- [ ] Add API key to local .env for development

### 0.7 Version Control & Documentation
**Priority**: P1
**Blockers**: 0.1
**Estimated Time**: 30 minutes

- [ ] Initialize git repository (if not already)
- [ ] Create .gitignore:
  - node_modules
  - .env, .env.local
  - dist, build
  - firebase-debug.log
  - .firebase/
- [ ] Create initial README.md with setup instructions
- [ ] Create DEVELOPMENT.md with local development guide
- [ ] Make initial commit

---

## Phase 1: Core Infrastructure (Day 1)

### 1.1 Firebase Client Configuration
**Priority**: P0
**Blockers**: 0.2, 0.4
**Estimated Time**: 1 hour

- [ ] Create `src/services/firebase.ts`
- [ ] Initialize Firebase app with config
- [ ] Configure Firebase emulator connections for local dev
- [ ] Export auth, storage, functions instances
- [ ] Create connection detection utility
- [ ] Test Firebase connection

### 1.2 Authentication System
**Priority**: P0
**Blockers**: 1.1
**Estimated Time**: 3 hours

- [ ] Create `src/contexts/AuthContext.tsx`
- [ ] Implement auth state management
- [ ] Create `useAuth` hook
- [ ] Implement anonymous sign-in
- [ ] Implement email/password sign-up
- [ ] Implement email/password sign-in
- [ ] Implement sign-out
- [ ] Create auth persistence handling
- [ ] Test auth flow with emulator

### 1.3 Auth UI Components
**Priority**: P1
**Blockers**: 1.2
**Estimated Time**: 2-3 hours

- [ ] Create `src/components/Auth/AuthProvider.tsx`
- [ ] Create `src/components/Auth/LoginForm.tsx`
- [ ] Create `src/components/Auth/SignupForm.tsx`
- [ ] Create simple auth modal/page
- [ ] Add "Continue as Guest" option (anonymous auth)
- [ ] Add form validation
- [ ] Add error handling and display
- [ ] Style auth components

### 1.4 Basic Chat UI Structure
**Priority**: P0
**Blockers**: 0.4
**Estimated Time**: 3-4 hours

- [ ] Create `src/components/Chat/ChatContainer.tsx` (main layout)
- [ ] Create `src/components/Chat/MessageList.tsx` (scrollable list)
- [ ] Create `src/components/Chat/Message.tsx` (individual message)
- [ ] Create `src/components/Chat/InputArea.tsx` (text input)
- [ ] Add basic styling (responsive layout)
- [ ] Implement auto-scroll to latest message
- [ ] Create message type definitions
- [ ] Test with mock messages

### 1.5 Chat State Management
**Priority**: P0
**Blockers**: 1.4
**Estimated Time**: 2 hours

- [ ] Create `src/hooks/useChat.ts`
- [ ] Implement message state (useState/useReducer)
- [ ] Implement send message function
- [ ] Implement clear chat function
- [ ] Add session ID generation
- [ ] Create ephemeral storage (in-memory)
- [ ] Test state updates

### 1.6 Cloud Functions Foundation
**Priority**: P0
**Blockers**: 0.5
**Estimated Time**: 2 hours

- [ ] Create `functions/src/index.ts` with exports
- [ ] Create `functions/src/api/chat.ts` (main endpoint)
- [ ] Implement basic auth middleware
- [ ] Add request logging
- [ ] Add error handling wrapper
- [ ] Create response helper utilities
- [ ] Test function deployment to emulator
- [ ] Test function call from frontend

---

## Phase 2: AI Integration & Image Processing (Day 2)

### 2.1 OpenAI Service Setup
**Priority**: P0
**Blockers**: 0.5, 0.6
**Estimated Time**: 2 hours

- [ ] Create `functions/src/services/openai.ts`
- [ ] Initialize OpenAI client
- [ ] Create chat completion wrapper
- [ ] Create vision API wrapper
- [ ] Add error handling for API failures
- [ ] Add retry logic
- [ ] Test with simple prompts

### 2.2 Vercel AI SDK Integration
**Priority**: P0
**Blockers**: 2.1
**Estimated Time**: 3 hours

- [ ] Install AI SDK in functions
- [ ] Create `functions/src/tutor/socraticEngine.ts`
- [ ] Set up AI SDK with OpenAI provider
- [ ] Configure session memory
- [ ] Create basic tool definitions
- [ ] Implement chat handler
- [ ] Test multi-turn conversation

### 2.3 System Prompts & Socratic Logic
**Priority**: P0
**Blockers**: 2.2
**Estimated Time**: 3 hours

- [ ] Create `functions/src/tutor/prompts.ts`
- [ ] Write main system prompt (Socratic approach)
- [ ] Create problem analysis prompt template
- [ ] Create hint generation prompt template
- [ ] Create validation prompt template
- [ ] Define conversation flow logic
- [ ] Add problem type detection
- [ ] Test with sample problems

### 2.4 Image Upload Frontend
**Priority**: P1
**Blockers**: 1.1
**Estimated Time**: 2 hours

- [ ] Create `src/components/Problem/ImageUpload.tsx`
- [ ] Implement file input with drag-and-drop
- [ ] Add image preview
- [ ] Add file type validation (jpg, png, pdf)
- [ ] Add file size limits
- [ ] Create upload progress indicator
- [ ] Style upload component
- [ ] Test image selection

### 2.5 Firebase Storage Integration
**Priority**: P1
**Blockers**: 2.4
**Estimated Time**: 2 hours

- [ ] Create `src/services/imageUpload.ts`
- [ ] Implement upload to Firebase Storage
- [ ] Generate unique filenames
- [ ] Set appropriate CORS rules
- [ ] Handle upload errors
- [ ] Return download URL
- [ ] Clean up old uploads (optional)
- [ ] Test upload flow

### 2.6 GPT-4 Vision Processing
**Priority**: P1
**Blockers**: 2.1, 2.5
**Estimated Time**: 3 hours

- [ ] Create `functions/src/vision/imageProcessor.ts`
- [ ] Implement GPT-4 Vision API call
- [ ] Create OCR extraction prompt
- [ ] Parse vision response for math problem
- [ ] Extract LaTeX if present
- [ ] Add confidence scoring
- [ ] Handle vision API errors
- [ ] Test with sample images

### 2.7 Process Image Endpoint
**Priority**: P1
**Blockers**: 2.6
**Estimated Time**: 2 hours

- [ ] Create `functions/src/api/processImage.ts`
- [ ] Implement Cloud Function endpoint
- [ ] Receive image URL from storage
- [ ] Call vision processor
- [ ] Return extracted problem
- [ ] Add authentication check
- [ ] Test end-to-end image flow
- [ ] Test with various image types

### 2.8 Frontend Image Processing Flow
**Priority**: P1
**Blockers**: 2.5, 2.7
**Estimated Time**: 2 hours

- [ ] Create `src/hooks/useImageProcess.ts`
- [ ] Implement upload → process → display flow
- [ ] Show processing status
- [ ] Display extracted problem
- [ ] Handle errors gracefully
- [ ] Add retry mechanism
- [ ] Test complete flow
- [ ] Add loading states

### 2.9 Create Test Problem Dataset
**Priority**: P0
**Blockers**: 2.3
**Estimated Time**: 2-3 hours

- [ ] Create `functions/tests/fixtures/` directory
- [ ] Create test dataset structure (JSON or TypeScript)
- [ ] Add 5+ linear equation problems with:
  - Problem text (plain and LaTeX)
  - Expected solution
  - Sample correct student responses
  - Sample incorrect student responses
  - Expected Socratic questions
  - Expected hints at each level
- [ ] Add 5+ quadratic equation problems with same structure
- [ ] Add 5+ word problems with same structure
- [ ] Add 5+ fraction problems with same structure
- [ ] Add 5+ geometry problems with same structure
- [ ] Include edge cases:
  - Malformed input
  - Multiple valid solution paths
  - Common student misconceptions
- [ ] Document expected behavior for each problem
- [ ] Create helper function to load test data
- [ ] Export test dataset for use in unit tests

---

## Phase 3: Socratic Dialogue & Validation (Day 3)

### 3.1 Math Validation Service
**Priority**: P0
**Blockers**: 0.5
**Estimated Time**: 3 hours

- [ ] Create `functions/src/validation/mathValidator.ts`
- [ ] Install and configure math.js
- [ ] Implement equivalence checking
- [ ] Handle different number formats
- [ ] Support fractions and decimals
- [ ] Add algebraic simplification
- [ ] Handle edge cases (undefined, infinity)
- [ ] Create test suite

### 3.2 Hybrid Validation System
**Priority**: P0
**Blockers**: 3.1, 2.2
**Estimated Time**: 3 hours

- [ ] Create `functions/src/validation/responseChecker.ts`
- [ ] Combine math.js + LLM validation
- [ ] Implement partial correctness detection
- [ ] Add conceptual understanding check
- [ ] Create validation result type
- [ ] Add validation confidence scoring
- [ ] Test with various responses
- [ ] Handle validation errors

### 3.3 AI Tools for Validation
**Priority**: P0
**Blockers**: 2.2, 3.2
**Estimated Time**: 2 hours

- [ ] Create `functions/src/tutor/tools.ts`
- [ ] Define `validateAnswer` tool with Zod schema
- [ ] Implement tool execution logic
- [ ] Define `assessUnderstanding` tool
- [ ] Define `generateHint` tool
- [ ] Add tool descriptions for AI
- [ ] Test tool calling
- [ ] Debug tool errors

### 3.4 Hint Escalation System
**Priority**: P0
**Blockers**: 3.3
**Estimated Time**: 3 hours

- [ ] Create hint level tracking in session state
- [ ] Implement hint level 1 (gentle questions)
- [ ] Implement hint level 2 (concrete hints)
- [ ] Implement hint level 3+ (direct guidance)
- [ ] Add hint generation logic
- [ ] Track student struggle count
- [ ] Add encouraging messages
- [ ] Test hint progression

### 3.5 Problem Type Handlers
**Priority**: P1
**Blockers**: 2.3
**Estimated Time**: 4 hours

- [ ] Create `functions/src/tutor/problemTypes.ts`
- [ ] Implement linear equation handler
- [ ] Implement quadratic equation handler
- [ ] Implement word problem handler
- [ ] Implement fractions handler
- [ ] Implement geometry handler
- [ ] Add problem type detection logic
- [ ] Test each problem type

### 3.6 Multi-Step Reasoning Flow
**Priority**: P0
**Blockers**: 2.2, 3.3
**Estimated Time**: 3 hours

- [ ] Design conversation state machine
- [ ] Implement problem analysis phase
- [ ] Implement information gathering phase
- [ ] Implement solution guidance phase
- [ ] Implement validation phase
- [ ] Add phase transitions
- [ ] Track current step
- [ ] Test complete flow

### 3.7 Frontend Validation Display
**Priority**: P1
**Blockers**: 3.2
**Estimated Time**: 2 hours

- [ ] Create validation result UI component
- [ ] Show correctness indicators (✓ or ✗)
- [ ] Display validation explanations
- [ ] Add visual feedback for hints
- [ ] Style validation messages
- [ ] Test with various validation results

---

## Phase 4: Math Rendering & Polish (Day 4)

### 4.1 KaTeX Integration
**Priority**: P0
**Blockers**: 0.4
**Estimated Time**: 2 hours

- [ ] Install react-katex and katex
- [ ] Import KaTeX CSS
- [ ] Create `src/components/Math/LatexRenderer.tsx`
- [ ] Add error boundary for render errors
- [ ] Support inline and block rendering
- [ ] Test with various LaTeX expressions
- [ ] Add rendering options (displayMode, etc.)

### 4.2 LaTeX Input Component
**Priority**: P0
**Blockers**: 4.1
**Estimated Time**: 2 hours

- [ ] Create `src/components/Math/LatexInput.tsx`
- [ ] Add LaTeX text input field
- [ ] Live preview of rendered LaTeX
- [ ] Add LaTeX symbol helper/palette (optional)
- [ ] Validate LaTeX syntax
- [ ] Handle invalid LaTeX gracefully
- [ ] Add example LaTeX snippets
- [ ] Test input and rendering

### 4.3 LaTeX Parser Utilities
**Priority**: P0
**Blockers**: 4.1
**Estimated Time**: 2 hours

- [ ] Create `src/utils/latex.ts`
- [ ] Implement LaTeX detection in text
- [ ] Parse mixed text + LaTeX
- [ ] Convert inline LaTeX markers ($...$)
- [ ] Convert block LaTeX markers ($$...$$)
- [ ] Handle escaped characters
- [ ] Add sanitization
- [ ] Test parser

### 4.4 Message LaTeX Rendering
**Priority**: P0
**Blockers**: 4.1, 4.3
**Estimated Time**: 2 hours

- [ ] Update Message component to detect LaTeX
- [ ] Render LaTeX inline with text
- [ ] Handle multiple LaTeX expressions per message
- [ ] Add fallback for render errors
- [ ] Style LaTeX consistently
- [ ] Test with tutor responses
- [ ] Test with student inputs

### 4.5 Problem Display Component
**Priority**: P1
**Blockers**: 4.1
**Estimated Time**: 2 hours

- [ ] Create `src/components/Problem/ProblemDisplay.tsx`
- [ ] Show original problem (text or image)
- [ ] Render extracted LaTeX
- [ ] Add problem type badge
- [ ] Show parsed metadata
- [ ] Style problem card
- [ ] Add edit button placeholder (post-MVP)
- [ ] Test with all problem types

### 4.6 UI Polish & Responsive Design
**Priority**: P1
**Blockers**: 1.4, 4.1
**Estimated Time**: 3-4 hours

- [ ] Create consistent color scheme
- [ ] Add CSS variables for theming
- [ ] Make chat responsive (mobile, tablet, desktop)
- [ ] Add loading states throughout
- [ ] Add animations (subtle)
- [ ] Polish button styles
- [ ] Polish input field styles
- [ ] Test on different screen sizes

### 4.7 Error Handling & User Feedback
**Priority**: P1
**Blockers**: 1.4
**Estimated Time**: 2 hours

- [ ] Create error message component
- [ ] Add toast notifications (optional)
- [ ] Handle network errors
- [ ] Handle API errors
- [ ] Handle validation errors
- [ ] Add retry buttons
- [ ] Show helpful error messages
- [ ] Test error scenarios

### 4.8 Comprehensive Testing with 5 Problem Types
**Priority**: P0
**Blockers**: 3.5, 4.4
**Estimated Time**: 3-4 hours

- [ ] Create test dataset with 5+ problems per type:
  - 5+ linear equations
  - 5+ quadratic equations
  - 5+ word problems
  - 5+ fraction problems
  - 5+ geometry problems
- [ ] Test each problem end-to-end
- [ ] Verify Socratic approach (no direct answers)
- [ ] Test hint escalation
- [ ] Test validation accuracy
- [ ] Document any issues
- [ ] Fix critical bugs
- [ ] Retest after fixes

---

## Phase 5: Deployment & Documentation (Day 5)

### 5.1 Environment Configuration
**Priority**: P0
**Blockers**: None
**Estimated Time**: 1 hour

- [ ] Create production environment variables
- [ ] Configure Firebase project for production
- [ ] Set OpenAI API key in production
- [ ] Configure CORS for custom domain
- [ ] Set up security rules
- [ ] Test environment switching

### 5.2 Build & Optimization
**Priority**: P0
**Blockers**: All Phase 4 tasks
**Estimated Time**: 2 hours

- [ ] Run production build: `npm run build`
- [ ] Analyze bundle size
- [ ] Optimize large dependencies
- [ ] Add code splitting if needed
- [ ] Minify assets
- [ ] Test production build locally
- [ ] Verify all features work in prod build

### 5.3 Firebase Deployment Setup
**Priority**: P0
**Blockers**: 5.1, 5.2
**Estimated Time**: 2 hours

- [ ] Configure firebase.json for hosting
- [ ] Set up rewrite rules for SPA
- [ ] Configure caching headers
- [ ] Deploy functions: `firebase deploy --only functions`
- [ ] Test functions in production
- [ ] Deploy storage rules
- [ ] Test storage upload

### 5.4 CORS Configuration
**Priority**: P0
**Blockers**: 5.3
**Estimated Time**: 1 hour

- [ ] Configure CORS in Cloud Functions
- [ ] Add allowed origins (custom domain)
- [ ] Test CORS from custom domain
- [ ] Add preflight handling
- [ ] Test with various HTTP methods
- [ ] Document CORS setup

### 5.5 Custom Domain Setup (Self-Hosted)
**Priority**: P1
**Blockers**: 5.2
**Estimated Time**: 1-2 hours

- [ ] Build frontend for production
- [ ] Transfer build files to hosting server
- [ ] Configure web server (nginx/Apache)
- [ ] Set up SSL/TLS certificates
- [ ] Configure DNS records
- [ ] Test domain accessibility
- [ ] Verify HTTPS works

### 5.6 Documentation - README
**Priority**: P0
**Blockers**: 5.3
**Estimated Time**: 2 hours

- [ ] Write project overview
- [ ] Document features
- [ ] Add screenshots
- [ ] Write setup instructions
- [ ] Document environment variables
- [ ] Add development guide
- [ ] Document deployment process
- [ ] Add troubleshooting section

### 5.7 Documentation - API Docs
**Priority**: P2
**Blockers**: None
**Estimated Time**: 1-2 hours

- [ ] Document Cloud Functions API
- [ ] Add request/response examples
- [ ] Document authentication
- [ ] Document error codes
- [ ] Add usage examples
- [ ] Document rate limits (if any)

### 5.8 Demo Video Creation
**Priority**: P1
**Blockers**: 5.5
**Estimated Time**: 2-3 hours

- [ ] Script demo walkthrough
- [ ] Record problem input (text)
- [ ] Record problem input (image)
- [ ] Demonstrate Socratic dialogue
- [ ] Show all 5 problem types
- [ ] Show hint escalation
- [ ] Show validation
- [ ] Edit and produce final video
- [ ] Upload to YouTube/hosting

### 5.9 Final Testing & QA
**Priority**: P0
**Blockers**: 5.5
**Estimated Time**: 2-3 hours

- [ ] Test all features in production
- [ ] Test on multiple browsers
- [ ] Test on mobile devices
- [ ] Test authentication flows
- [ ] Test image upload
- [ ] Test all problem types
- [ ] Verify performance
- [ ] Check for console errors

### 5.10 Launch Checklist
**Priority**: P0
**Blockers**: 5.9
**Estimated Time**: 1 hour

- [ ] All tests passing
- [ ] Documentation complete
- [ ] Demo video ready
- [ ] Custom domain working
- [ ] SSL/HTTPS configured
- [ ] CORS properly configured
- [ ] No critical bugs
- [ ] Performance acceptable
- [ ] Error tracking set up (optional)
- [ ] Analytics set up (optional)

---

## Post-MVP Features (Days 6-7, Optional)

### Stretch Feature 1: Streaming Responses
**Priority**: P3
**Estimated Time**: 3-4 hours

- [ ] Implement Server-Sent Events (SSE)
- [ ] Update AI SDK to use streaming
- [ ] Add frontend streaming handler
- [ ] Progressive message rendering
- [ ] Test streaming stability
- [ ] Add fallback for non-streaming

### Stretch Feature 2: Interactive Whiteboard
**Priority**: P3
**Estimated Time**: 6-8 hours

- [ ] Research canvas library (Excalidraw, tldraw)
- [ ] Integrate whiteboard component
- [ ] Add drawing tools
- [ ] Implement real-time sync (if needed)
- [ ] Add LaTeX overlay on whiteboard
- [ ] Test with geometry problems

### Stretch Feature 3: Voice Interface
**Priority**: P3
**Estimated Time**: 4-6 hours

- [ ] Integrate Web Speech API or OpenAI TTS
- [ ] Implement text-to-speech for tutor
- [ ] Implement speech-to-text for student
- [ ] Add voice controls
- [ ] Test voice accuracy
- [ ] Add voice settings

### Stretch Feature 4: Progress Tracking
**Priority**: P3
**Estimated Time**: 4-5 hours

- [ ] Design Firestore schema
- [ ] Implement session persistence
- [ ] Store conversation history
- [ ] Track problem completion
- [ ] Create progress dashboard
- [ ] Add statistics
- [ ] Test data persistence

### Stretch Feature 5: OCR Editing Interface
**Priority**: P3
**Estimated Time**: 2-3 hours

- [ ] Add edit mode after OCR extraction
- [ ] Allow text correction
- [ ] Re-render corrected problem
- [ ] Add confirm/cancel buttons
- [ ] Test editing flow

---

## Task Summary by Priority

### P0 (Critical - Must Complete for MVP)
- Phase 0: All environment setup (0.1-0.6)
- Phase 1: Core infrastructure (1.1, 1.2, 1.4, 1.5, 1.6)
- Phase 2: AI integration (2.1, 2.2, 2.3)
- Phase 3: Validation & dialogue (3.1, 3.2, 3.3, 3.4, 3.6, 3.8)
- Phase 4: Math rendering (4.1, 4.2, 4.3, 4.4, 4.8)
- Phase 5: Deployment (5.1, 5.2, 5.3, 5.4, 5.6, 5.9, 5.10)

### P1 (High - Important for Good MVP)
- Phase 1: Auth UI (1.3)
- Phase 2: Image processing (2.4-2.8)
- Phase 3: Problem types (3.5), validation display (3.7)
- Phase 4: UI polish (4.5, 4.6, 4.7)
- Phase 5: Custom domain (5.5), demo video (5.8)

### P2 (Medium - Nice to Have)
- Phase 5: API docs (5.7)

### P3 (Low - Post-MVP)
- All stretch features

---

## Dependency Chain (Critical Path)

```
0.1 (Dev Setup)
  ├─> 0.2 (Firebase Project)
  │     ├─> 0.3 (Emulators)
  │     └─> 0.5 (Functions Setup)
  │           └─> 2.1 (OpenAI Service)
  │                 ├─> 2.2 (AI SDK)
  │                 │     ├─> 2.3 (Prompts)
  │                 │     ├─> 3.3 (Tools)
  │                 │     └─> 3.6 (Multi-step)
  │                 └─> 2.6 (Vision)
  └─> 0.4 (Frontend Setup)
        ├─> 1.1 (Firebase Client)
        │     └─> 1.2 (Auth System)
        ├─> 1.4 (Chat UI)
        │     ├─> 1.5 (Chat State)
        │     └─> 4.1 (KaTeX)
        │           ├─> 4.3 (LaTeX Utils)
        │           └─> 4.4 (Message Rendering)
        └─> 4.8 (Testing)
              └─> 5.2 (Build)
                    └─> 5.9 (QA)
                          └─> 5.10 (Launch)
```

---

## Time Estimates

- **Phase 0 (Setup)**: 6-8 hours
- **Phase 1 (Infrastructure)**: 12-15 hours
- **Phase 2 (AI & Images)**: 14-18 hours
- **Phase 3 (Dialogue)**: 16-20 hours
- **Phase 4 (Polish)**: 14-18 hours
- **Phase 5 (Deploy)**: 10-14 hours

**Total MVP Time**: 72-93 hours (~5-7 days with 12-14 hour workdays)

**Stretch Features**: +15-25 hours (2-3 additional days)
