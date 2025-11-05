# Math Helper: AI Math Tutor

An AI-powered math tutor that guides students through problem-solving using Socratic questioning methodology, similar to the OpenAI x Khan Academy demo.

## Features

- **Socratic Dialogue**: Guides students with questions, never giving direct answers
- **Multi-Format Input**: Accept problems via text (plain or LaTeX) or image upload
- **Math Rendering**: Beautiful equation display using KaTeX
- **5 Problem Types**: Linear equations, quadratics, word problems, fractions, and geometry
- **Smart Validation**: Hybrid approach using math.js + AI for correctness checking
- **Hint System**: Escalating hints that adapt to student understanding

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Backend**: Firebase Cloud Functions (Node.js + TypeScript)
- **AI**: OpenAI API (GPT-4 + GPT-4 Vision) with Vercel AI SDK
- **Math**: KaTeX rendering, math.js validation
- **Development**: Firebase Local Emulators

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Firebase CLI (`npm install -g firebase-tools`)
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone <repo-url>
cd p4-math
```

2. Install dependencies:
```bash
cd frontend && npm install
cd ../functions && npm install
```

3. Set up environment variables:

Frontend (`.env.local`):
```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=p4-math-dev.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=p4-math-dev
VITE_FIREBASE_STORAGE_BUCKET=p4-math-dev.appspot.com
VITE_USE_EMULATORS=true
```

Functions (`.env`):
```env
OPENAI_API_KEY=sk-your-openai-key
```

4. Start Firebase emulators:
```bash
firebase emulators:start
```

5. In another terminal, start the frontend:
```bash
cd frontend && npm run dev
```

6. Visit http://localhost:5173

## Development

See [DEVELOPMENT.md](./DEVELOPMENT.md) for detailed development guide.

## Project Structure

```
p4-math/
├── frontend/           # React frontend
│   ├── src/
│   │   ├── components/ # UI components
│   │   ├── hooks/      # Custom React hooks
│   │   ├── services/   # Firebase & API services
│   │   ├── types/      # TypeScript types
│   │   └── utils/      # Utilities
├── functions/          # Cloud Functions
│   └── src/
│       ├── api/        # API endpoints
│       ├── tutor/      # Socratic engine
│       ├── vision/     # Image processing
│       └── validation/ # Answer validation
└── .devdocs/          # Planning documents
```

## Documentation

- [Product Requirements](/.devdocs/starter/starter-prd.md)
- [Architecture](/.devdocs/starter/starter-arch.md)
- [Task List](/.devdocs/starter/starter-tasks.md)

## License

MIT
