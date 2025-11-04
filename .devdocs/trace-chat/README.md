# Chat System Architecture Trace

Documentation of how the P4-Math chat and tutoring system works internally.

## 📁 Documents

### [session-history-status.md](./session-history-status.md)
**Answers**: Do we have chat session history? Do subsequent messages contain context?

**Quick Summary:**
- ✅ **YES** - Chat history IS working
- ✅ Full conversation context sent to OpenAI on each turn
- ✅ AI remembers previous messages in the session
- ❌ History is **NOT** persisted across page refresh (React state only)

**Key Finding**: History works within a session, but sessions are ephemeral (no database yet).

### [ocr-to-session-flow.md](./ocr-to-session-flow.md)
**Answers**: How does OCR-extracted LaTeX flow into the session history?

**Quick Summary:**
- ✅ Extracted **text** is prepended to user message → sent to OpenAI
- ✅ Extracted **LaTeX** is returned to frontend → shown to user
- ❌ LaTeX is **NOT** included in OpenAI conversation context
- ❌ System messages are **filtered out** of conversation history

**Key Finding**: The LaTeX is metadata for display/rendering, not for the AI's understanding.

## 🎯 Quick Reference

### Current Chat Flow

1. **User Input** → Frontend (`useChat.ts`)
2. **Image Upload** → Firebase Storage (if image provided)
3. **Vision OCR** → GPT-4 Vision extracts text + LaTeX
4. **Message Preparation** → Extracted text prepended to user message
5. **OpenAI Call** → Socratic response generation
6. **Response Display** → Show extracted problem + AI response to user
7. **History Building** → Frontend reconstructs history (excludes system messages)

### Data Storage

| Data Type | Storage Location | Persistence |
|-----------|-----------------|-------------|
| Chat Messages | Frontend state (`useState`) | Session only (lost on refresh) |
| Images | Firebase Storage | Permanent |
| Session ID | Frontend state | Session only |
| Conversation Context | Not stored | Rebuilt on each request |

### Key Components

**Frontend:**
- `useChat.ts` - Chat state management
- `InputArea.tsx` - User input + image upload
- `ChatContainer.tsx` - Display messages
- `ImageUpload.tsx` - Drag-and-drop upload
- `ImageProcessing.tsx` - Processing animation

**Backend:**
- `chat.ts` - Main API endpoint
- `socraticEngine.ts` - OpenAI conversation logic
- `imageProcessor.ts` - GPT-4 Vision OCR
- `openai.ts` - OpenAI client wrapper

## 🔍 Common Questions

### Where is the conversation history stored?
**Answer**: In the frontend's React state (`useChat.ts:10`). Lost on page refresh.

### Does OpenAI see the LaTeX?
**Answer**: No, only the plain text extracted from the image.

### Why are system messages filtered out?
**Answer**: They're UI-only messages for the user (line 51 in `useChat.ts`). OpenAI doesn't need to see "📸 Extracted from image" messages.

### How is hint count tracked?
**Answer**: It's not currently tracked (hardcoded to 0 in `chat.ts:93`). TODO for Phase 3.

### Can users resume a session after refresh?
**Answer**: No, currently sessions are ephemeral. Firestore persistence is post-MVP.

## 🛠️ Implementation Status

### ✅ Implemented (Phase 2)
- Basic chat UI
- Message state management
- OpenAI integration with Socratic prompts
- Image upload to Firebase Storage
- GPT-4 Vision OCR
- LaTeX extraction and display

### ⏳ TODO (Phase 3)
- Math validation service
- Hint count tracking
- Problem type awareness in prompts
- Session persistence (Firestore)
- Multi-step reasoning flow

### 📋 TODO (Phase 4)
- KaTeX rendering
- LaTeX input component
- Problem display component

## 📊 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                             │
│                                                             │
│  useChat Hook                                               │
│  ├─ messages: Message[]          (useState)                 │
│  ├─ sessionId: string             (useState)                │
│  ├─ sendMessage()                                           │
│  └─ Build conversationHistory     (filter system messages)  │
│                                                             │
│  InputArea                                                  │
│  ├─ Text input                                              │
│  ├─ Image upload                                            │
│  └─ Firebase Storage upload                                 │
└─────────────────────────────────────────────────────────────┘
                         │
                         │ HTTPS Callable Function
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                        BACKEND                              │
│                                                             │
│  chat.ts                                                    │
│  ├─ Receive: message, conversationHistory, imageURL        │
│  ├─ If imageURL:                                            │
│  │   ├─ processImage() → GPT-4 Vision                      │
│  │   └─ Prepend extracted text to message                  │
│  ├─ generateSocraticResponse()                              │
│  │   ├─ Build messages: [system, ...history, user]         │
│  │   └─ OpenAI chat completion                             │
│  └─ Return: { message, extractedProblem }                  │
│                                                             │
│  socraticEngine.ts                                          │
│  ├─ SOCRATIC_SYSTEM_PROMPT                                  │
│  ├─ Build conversation context                             │
│  └─ OpenAI API call                                         │
└─────────────────────────────────────────────────────────────┘
                         │
                         │ OpenAI API
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                     OPENAI GPT-4o                           │
│                                                             │
│  Receives:                                                  │
│  - System prompt (Socratic method instructions)            │
│  - Conversation history (user + assistant only)            │
│  - Current user message (with prepended extracted text)    │
│                                                             │
│  Returns:                                                   │
│  - Socratic response (question or guidance)                │
└─────────────────────────────────────────────────────────────┘
```

## 🔗 External Resources

- **OpenAI Chat Completions**: https://platform.openai.com/docs/api-reference/chat
- **Firebase Functions**: https://firebase.google.com/docs/functions
- **Firebase Storage**: https://firebase.google.com/docs/storage
- **GPT-4 Vision**: https://platform.openai.com/docs/guides/vision

## 📝 Notes for Contributors

When modifying the chat system:

1. **Be careful with history filtering** - System messages are intentionally excluded
2. **LaTeX is display metadata** - Don't send it to OpenAI (wastes tokens)
3. **Session state is ephemeral** - Plan for Firestore migration in Phase 3
4. **Hint count is hardcoded** - Needs proper tracking system
5. **updatedContext is ignored** - Return value from `socraticEngine` is unused

## 🐛 Known Issues

1. **No session persistence** - Lost on page refresh
2. **No hint count tracking** - Always sends 0 to engine
3. **updatedContext unused** - Backend calculates it but frontend rebuilds from scratch
4. **No problem type in prompt** - AI doesn't know if linear/quadratic/etc
5. **No retry mechanism** - If API fails, user must manually retry
