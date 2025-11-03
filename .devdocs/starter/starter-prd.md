# Product Requirements Document: P4-Math AI Tutor (Starter Epic)

## Overview

P4-Math is an AI-powered math tutor that guides students through problem-solving using Socratic questioning methodology. The system helps students discover solutions through guided dialogue rather than providing direct answers, similar to the OpenAI x Khan Academy demo.

## Success Criteria

- Successfully guides students through 5+ distinct problem types without giving direct answers
- Maintains conversation context throughout the tutoring session
- Adapts responses to student understanding level
- Provides escalating hints when students are stuck

## Target Problem Types (MVP)

1. **Linear Equations**: Simple algebraic equations (e.g., 2x + 5 = 13)
2. **Quadratic Equations**: Second-degree polynomials (e.g., x² - 5x + 6 = 0)
3. **Word Problems**: Real-world scenarios requiring mathematical translation
4. **Fractions**: Operations, simplification, and equivalence
5. **Geometry**: Visual problems requiring spatial reasoning (special case)

## Core Features (MVP)

### 1. Problem Input System
- **Text Entry**: Support both plain text and LaTeX input formats
  - Plain: "2x + 5 = 13"
  - LaTeX: "2x + 5 = 13" or "\frac{1}{2}"
- **Image Upload**: Accept problem screenshots
  - Use OpenAI GPT-4 Vision for OCR/parsing
  - Extract math problems from uploaded images
  - Direct-to-tutoring flow (no OCR editing in MVP)

### 2. Socratic Dialogue Engine
- **Guided Questioning**: Ask leading questions to help students think through problems
- **Response Validation**:
  - Mathematical equivalence checking using math.js
  - LLM-based semantic validation for conceptual understanding
  - Accept partial progress and recognize correct reasoning
- **Hint System**:
  - Never provide direct answers
  - Provide concrete hints after 2+ unsuccessful attempts
  - Escalate to more direct guidance if still stuck (while maintaining teaching approach)
- **Conversation Context**: Maintain session memory throughout dialogue (ephemeral in MVP)

### 3. Math Rendering
- **Display Engine**: KaTeX for LaTeX rendering
- **Bidirectional Support**:
  - Parse LaTeX input from students
  - Render formatted equations in tutor responses
- **Real-time Rendering**: Display equations properly as they're typed/received

### 4. Web Interface
- **Chat UI**: Clean, intuitive chat interface
- **Input Methods**:
  - Text input field with LaTeX support
  - Image upload button
- **Conversation Display**: Show complete dialogue history
- **Math Display**: Properly formatted equations inline with text

## Authentication & User Management

### MVP
- **Anonymous Sessions**: Allow usage without login
- **Sign-up/Login**: Firebase Authentication
  - Email/password authentication
  - User profile creation
- **Session Management**: Basic auth state handling

### Post-MVP
- **Progress Tracking**: Store student history and performance
- **Persistent History**: Conversation storage in Firebase Firestore
- **Cross-device Sync**: Access history from any device

## Technical Architecture Decisions

### Frontend
- **Framework**: React with TypeScript
- **Build Tool**: Vite
- **Math Rendering**: KaTeX (react-katex)
- **State Management**: React Context or lightweight state library

### Backend
- **Cloud Functions**: Firebase Cloud Functions (Node.js/TypeScript)
- **Authentication**: Firebase Auth
- **Storage**: Firebase Storage (for uploaded images)
- **Development**: Firebase Local Emulators

### AI Integration
- **LLM Provider**: OpenAI API (GPT-4 for dialogue, GPT-4 Vision for images)
- **Agent Framework**: Vercel AI SDK
  - Tool calling for structured operations
  - Session memory for conversation context
  - Multi-step reasoning for Socratic flow
- **Validation**: math.js for mathematical equivalence

## User Flow

### Text Input Flow
1. Student enters problem (text or LaTeX)
2. System parses and renders the problem
3. Tutor asks initial guiding question
4. Student responds
5. System validates response (math.js + LLM)
6. Tutor provides feedback and next question
7. Repeat until solution is reached
8. Tutor validates final answer and provides encouragement

### Image Input Flow
1. Student uploads problem screenshot
2. GPT-4 Vision extracts problem text
3. System renders extracted problem
4. Proceed with Socratic dialogue (same as text flow)

### Stuck Student Flow
1. Student provides incorrect response
2. Tutor asks clarifying question
3. If still incorrect after 2+ attempts:
   - Provide concrete hint
4. If still stuck after hints:
   - Escalate to more direct guidance
   - Break problem into smaller steps
   - Maintain teaching approach (no direct answers)

## Socratic Teaching Principles

### System Behavior
- **Never give direct answers**: Guide through questioning
- **Patient and encouraging**: Use positive reinforcement
- **Adaptive**: Adjust complexity based on student responses
- **Structured approach**:
  1. Parse and understand the problem
  2. Inventory known information
  3. Identify the goal
  4. Guide method selection
  5. Step through solution
  6. Validate answer

### Example Question Types
- "What information do we have?"
- "What are we trying to find?"
- "What method might help us here?"
- "Why do you think that approach would work?"
- "What should we do first?"
- "How do we undo this operation?"

## Non-Goals (Post-MVP)

### High-Value Features
- Interactive whiteboard for visual explanations
- Step-by-step visualization with animations
- Voice interface (text-to-speech + speech-to-text)
- Streaming responses for better UX

### Polish Features
- Animated avatar tutor character
- Difficulty modes by grade level
- Practice problem generation
- OCR result editing interface
- Persistent conversation history

## Success Metrics

### Functional Requirements
- [ ] Parses 5+ problem types correctly
- [ ] Maintains context through multi-turn conversations
- [ ] Provides hints without direct answers
- [ ] Validates responses accurately
- [ ] Renders math equations properly

### Quality Requirements
- [ ] Response time < 3 seconds for text input
- [ ] Response time < 5 seconds for image processing
- [ ] Mathematical validation accuracy > 95%
- [ ] System usable without login (anonymous mode)

## Timeline

### Day 1: Foundation
- Project setup and Firebase configuration
- Basic chat UI with text input
- OpenAI API integration (basic)

### Day 2: Image Processing
- Image upload functionality
- GPT-4 Vision integration
- Extract and display problem text

### Day 3: Socratic Logic
- Implement dialogue flow with Vercel AI SDK
- Tool calling and session memory
- Response validation system

### Day 4: Math Rendering & Testing
- KaTeX integration
- UI polish and responsive design
- Test with all 5 problem types

### Day 5: Deployment & Documentation
- Firebase deployment preparation
- CORS configuration
- README and demo video
- Final testing

### Days 6-7 (Optional)
- Stretch features as time permits
