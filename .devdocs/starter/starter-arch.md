# Architecture Document: P4-Math AI Tutor (Starter Epic)

## System Overview

P4-Math is a full-stack web application combining React frontend with Firebase backend services and OpenAI API for AI tutoring capabilities. The system uses a Socratic questioning approach to guide students through math problems.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  React + TypeScript + Vite                             │ │
│  │  - Chat UI Component                                   │ │
│  │  - Problem Input (Text/Image)                          │ │
│  │  - KaTeX Math Renderer                                 │ │
│  │  - Firebase Auth UI                                    │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTPS
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Firebase Services                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Auth       │  │   Storage    │  │  Functions   │      │
│  │              │  │              │  │              │      │
│  │ - Anonymous  │  │ - Images     │  │ - Tutoring   │      │
│  │ - Email/Pass │  │              │  │ - Vision     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ API Calls
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                       OpenAI API                             │
│  ┌──────────────┐           ┌──────────────┐               │
│  │   GPT-4      │           │  GPT-4 Vision│               │
│  │              │           │              │               │
│  │ - Socratic   │           │ - OCR        │               │
│  │   Dialogue   │           │ - Problem    │               │
│  │ - Validation │           │   Extraction │               │
│  └──────────────┘           └──────────────┘               │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Frontend Layer
- **Framework**: React 18+ with TypeScript
- **Build Tool**: Vite (fast dev server, optimized builds)
- **Styling**: CSS Modules or Tailwind CSS
- **Math Rendering**: react-katex + KaTeX CSS
- **HTTP Client**: Firebase SDK + fetch API
- **State Management**:
  - React Context for auth state
  - useState/useReducer for local state
  - Session memory handled by AI SDK

### Backend Layer
- **Cloud Functions**: Firebase Cloud Functions (Node.js 18+, TypeScript)
- **Authentication**: Firebase Authentication
- **File Storage**: Firebase Storage (for uploaded images)
- **Development**: Firebase Local Emulator Suite

### AI/ML Layer
- **LLM Provider**: OpenAI API
  - GPT-4 for Socratic dialogue
  - GPT-4 Vision for image processing
- **Agent Framework**: Vercel AI SDK
  - `ai` package for chat and tool calling
  - Session memory management
  - Structured outputs
- **Math Validation**: math.js library

## Component Architecture

### Frontend Components

```
src/
├── components/
│   ├── Chat/
│   │   ├── ChatContainer.tsx       # Main chat interface
│   │   ├── MessageList.tsx         # Displays conversation
│   │   ├── Message.tsx             # Individual message
│   │   └── InputArea.tsx           # Text + image input
│   ├── Math/
│   │   ├── LatexRenderer.tsx       # KaTeX wrapper
│   │   └── LatexInput.tsx          # LaTeX text input
│   ├── Problem/
│   │   ├── ProblemDisplay.tsx      # Show parsed problem
│   │   └── ImageUpload.tsx         # Image upload UI
│   └── Auth/
│       ├── AuthProvider.tsx        # Firebase auth context
│       ├── LoginForm.tsx           # Sign in UI
│       └── SignupForm.tsx          # Sign up UI
├── hooks/
│   ├── useChat.ts                  # Chat state management
│   ├── useAuth.ts                  # Auth state
│   └── useTutor.ts                 # Tutor API calls
├── services/
│   ├── firebase.ts                 # Firebase config
│   ├── tutorApi.ts                 # Cloud Functions API
│   └── imageUpload.ts              # Image handling
├── types/
│   ├── chat.ts                     # Message types
│   └── problem.ts                  # Problem types
└── utils/
    ├── latex.ts                    # LaTeX utilities
    └── validation.ts               # Input validation
```

### Backend Functions

```
functions/
├── src/
│   ├── tutor/
│   │   ├── socraticEngine.ts       # Main dialogue logic
│   │   ├── tools.ts                # AI SDK tool definitions
│   │   └── prompts.ts              # System prompts
│   ├── vision/
│   │   ├── imageProcessor.ts       # GPT-4 Vision integration
│   │   └── ocrExtractor.ts         # Problem extraction
│   ├── validation/
│   │   ├── mathValidator.ts        # math.js validation
│   │   └── responseChecker.ts      # Hybrid validation
│   ├── api/
│   │   ├── chat.ts                 # Chat endpoint
│   │   └── processImage.ts         # Image processing endpoint
│   └── index.ts                    # Function exports
├── package.json
└── tsconfig.json
```

## Data Models

### Message Type
```typescript
interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  latex?: string;              // Rendered LaTeX if present
  timestamp: number;
  metadata?: {
    problemType?: ProblemType;
    validationResult?: ValidationResult;
    hintLevel?: number;
  };
}
```

### Problem Type
```typescript
enum ProblemType {
  LINEAR = 'linear',
  QUADRATIC = 'quadratic',
  WORD_PROBLEM = 'word_problem',
  FRACTIONS = 'fractions',
  GEOMETRY = 'geometry'
}

interface Problem {
  id: string;
  type: ProblemType;
  text: string;
  latex?: string;
  imageUrl?: string;
  parsedAt: number;
}
```

### Session State
```typescript
interface TutoringSession {
  sessionId: string;
  userId?: string;             // Optional for anonymous
  problem: Problem;
  messages: Message[];
  state: {
    hintCount: number;
    currentStep: string;
    studentUnderstanding: 'high' | 'medium' | 'low';
  };
  createdAt: number;
}
```

### Validation Result
```typescript
interface ValidationResult {
  isCorrect: boolean;
  isPartiallyCorrect: boolean;
  explanation: string;
  mathematicallyEquivalent?: boolean;  // From math.js
  conceptuallySound?: boolean;         // From LLM
}
```

## API Endpoints

### Cloud Functions

#### POST /api/chat
**Purpose**: Main tutoring dialogue endpoint

**Request**:
```typescript
{
  sessionId: string;
  message: string;
  userId?: string;
}
```

**Response**:
```typescript
{
  message: string;
  latex?: string;
  validation?: ValidationResult;
  nextPrompt?: string;
}
```

#### POST /api/processImage
**Purpose**: Extract problem from uploaded image

**Request**:
```typescript
{
  imageUrl: string;
  userId?: string;
}
```

**Response**:
```typescript
{
  problem: Problem;
  extractedText: string;
  confidence: number;
}
```

## AI Agent Architecture

### Vercel AI SDK Integration

```typescript
// Socratic Tutor Agent
const socraticAgent = {
  tools: {
    validateAnswer: tool({
      description: 'Validate student response mathematically',
      parameters: z.object({
        studentAnswer: z.string(),
        expectedAnswer: z.string(),
      }),
      execute: async ({ studentAnswer, expectedAnswer }) => {
        // Use math.js for equivalence
        // Return validation result
      }
    }),

    assessUnderstanding: tool({
      description: 'Assess student understanding level',
      parameters: z.object({
        responses: z.array(z.string()),
      }),
      execute: async ({ responses }) => {
        // Analyze response patterns
        // Return understanding level
      }
    }),

    generateHint: tool({
      description: 'Generate appropriate hint based on context',
      parameters: z.object({
        problem: z.string(),
        studentProgress: z.string(),
        hintLevel: z.number(),
      }),
      execute: async ({ problem, studentProgress, hintLevel }) => {
        // Generate escalating hints
      }
    })
  },

  systemPrompt: `You are a patient math tutor using Socratic method...`
};
```

### Multi-Step Reasoning Flow

```
1. Problem Analysis
   ├─> Identify problem type
   ├─> Extract known information
   └─> Determine solution approach

2. Initial Questioning
   ├─> Ask about what's given
   ├─> Ask about the goal
   └─> Assess prior knowledge

3. Guided Solution
   ├─> Break into steps
   ├─> Ask leading questions
   ├─> Validate each response
   └─> Provide hints if needed

4. Answer Validation
   ├─> Check mathematical correctness
   ├─> Verify reasoning process
   └─> Provide encouragement
```

## Security & Authentication

### Firebase Auth Configuration
- **Anonymous Auth**: Enabled for MVP
- **Email/Password**: Enabled
- **Session Management**: Client-side token refresh
- **CORS**: Configure for custom domain

### API Security
```typescript
// Cloud Function authentication middleware
async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.split('Bearer ')[1];

  if (!token) {
    // Allow anonymous sessions
    req.user = { anonymous: true };
    return next();
  }

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    res.status(401).send('Unauthorized');
  }
}
```

## Development Environment

### Firebase Local Emulators
```bash
firebase emulators:start
```

**Emulated Services**:
- Auth: localhost:9099
- Functions: localhost:5001
- Storage: localhost:9199
- Firestore: localhost:8080 (for post-MVP)

### Environment Variables
```
# .env.local (Frontend)
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...

# .env (Functions)
OPENAI_API_KEY=...
```

## Performance Considerations

### Response Times
- **Text Input**: Target < 3 seconds
  - Frontend: < 100ms
  - Network: < 500ms
  - Cloud Function + OpenAI: < 2.5s

- **Image Processing**: Target < 5 seconds
  - Upload: < 1s
  - GPT-4 Vision: < 3s
  - Parse & Respond: < 1s

### Optimization Strategies
- **Frontend**:
  - Code splitting with Vite
  - Lazy load KaTeX only when needed
  - Optimize image uploads (compress before upload)

- **Backend**:
  - Keep Cloud Functions warm (scheduled ping)
  - Cache common validation patterns
  - Parallel processing where possible

## Deployment Architecture

### Frontend Deployment
- Build with Vite: `npm run build`
- Static files served from custom domain
- CDN for assets (optional)

### Backend Deployment
- Firebase Functions: `firebase deploy --only functions`
- Environment variables via Firebase config
- CORS configured for custom domain

### CI/CD (Optional for MVP)
- GitHub Actions for automated testing
- Deploy on merge to main branch

## Error Handling

### Frontend Error Handling
```typescript
try {
  const response = await tutorApi.sendMessage(message);
  // Handle response
} catch (error) {
  if (error.code === 'auth/unauthorized') {
    // Handle auth error
  } else if (error.code === 'functions/timeout') {
    // Handle timeout
  } else {
    // Generic error handling
  }
}
```

### Backend Error Handling
```typescript
// Cloud Function error wrapper
export const chat = onCall(async (request) => {
  try {
    // Process request
    return { success: true, data };
  } catch (error) {
    console.error('Chat error:', error);

    if (error instanceof OpenAIError) {
      throw new HttpsError('internal', 'AI service error');
    }

    throw new HttpsError('internal', 'Unknown error');
  }
});
```

## Testing Strategy

### Frontend Testing
- **Unit Tests**: Vitest for components and utilities
- **Integration Tests**: Testing Library for user flows
- **E2E Tests**: Playwright (post-MVP)

### Backend Testing
- **Unit Tests**: Jest for Cloud Functions
- **Integration Tests**: Firebase Emulator Suite
- **API Tests**: Supertest for endpoints

### Manual Testing Checklist
- [ ] Test each of 5 problem types
- [ ] Test image upload and OCR
- [ ] Test LaTeX input and rendering
- [ ] Test anonymous session
- [ ] Test authenticated session
- [ ] Test hint escalation
- [ ] Test validation accuracy

## Monitoring & Logging

### Firebase Console
- Function execution logs
- Error tracking
- Performance monitoring

### Custom Logging
```typescript
// Structured logging in Cloud Functions
logger.info('Tutoring session started', {
  sessionId,
  problemType,
  userId: userId || 'anonymous'
});
```

## Future Architecture Considerations (Post-MVP)

### Firestore Integration
```
collections/
├── users/
│   └── {userId}/
│       ├── profile
│       └── sessions/
│           └── {sessionId}/
│               └── messages/
└── problems/
    └── {problemId}
```

### Streaming Implementation
- Server-Sent Events (SSE) for real-time responses
- Vercel AI SDK streaming utilities
- Progressive message rendering

### Scalability
- Cloud Functions max instances configuration
- Rate limiting per user
- OpenAI API quota management
