# OCR LaTeX → Session History Flow

This document traces how OCR-extracted LaTeX from images flows into the conversation session history.

## 🔍 Quick Answer

**The OCR LaTeX does NOT directly enter the session history sent to OpenAI.**

Instead:
1. ✅ **Extracted text** is prepended to the user's message and sent to the AI
2. ✅ **LaTeX metadata** is returned to frontend for display to the user
3. ❌ **LaTeX is NOT** included in the OpenAI conversation context

## 📊 Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│ FRONTEND: User uploads image                                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ InputArea.tsx:72-80                                             │
│   handleImageSelected(file)                                     │
│   - Creates base64 preview for animation                        │
│   - Stores file locally                                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ ImageUpload Component → Firebase Storage                        │
│   uploadImage(file, userId)                                     │
│   - Uploads to: problem-images/{userId}/{filename}              │
│   - Returns: downloadURL (public HTTPS URL)                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ useChat.ts:57-62                                                │
│   sendChatMessage(sessionId, content, history, imageURL)        │
│                                                                  │
│   Sends to backend:                                             │
│   {                                                              │
│     sessionId: "session-123...",                                │
│     message: "Here is my math problem:",                        │
│     conversationHistory: [                                      │
│       { role: 'user', content: 'previous msg' },                │
│       { role: 'assistant', content: 'previous response' }       │
│     ],                                                           │
│     imageURL: "https://firebasestorage.../image.jpg"            │
│   }                                                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ BACKEND: functions/src/api/chat.ts:63-85                        │
│                                                                  │
│   if (imageURL) {                                               │
│     visionResult = await processImage(imageURL)                 │
│     // Returns: { text, latex, confidence, problemType }        │
│                                                                  │
│     // CRITICAL: Prepend extracted text to user message         │
│     userMessage = `[Extracted from image]                       │
│                     ${visionResult.text}                        │
│                                                                  │
│                     ${message}`                                 │
│   }                                                              │
│                                                                  │
│   Example userMessage after extraction:                         │
│   "[Extracted from image]                                       │
│    2x + 5 = 13                                                  │
│                                                                  │
│    Here is my math problem:"                                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ chat.ts:87-94                                                   │
│   Build conversation context                                    │
│                                                                  │
│   context = {                                                   │
│     messages: conversationHistory.map(msg => ({                 │
│       role: msg.role,    // 'user' or 'assistant'              │
│       content: msg.content                                      │
│     })),                                                         │
│     hintCount: 0                                                │
│   }                                                              │
│                                                                  │
│   NOTE: conversationHistory does NOT include the current        │
│         message yet - that's in userMessage variable            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ chat.ts:97                                                      │
│   generateSocraticResponse(userMessage, context)                │
│                                                                  │
│   Passes:                                                        │
│   - userMessage: "[Extracted from image]\n2x + 5 = 13\n\n..."  │
│   - context: { messages: [...history], hintCount: 0 }          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ socraticEngine.ts:28-33                                         │
│   Build messages array for OpenAI                               │
│                                                                  │
│   messages = [                                                  │
│     { role: 'system', content: SOCRATIC_SYSTEM_PROMPT },        │
│     ...context.messages,  // Previous conversation              │
│     { role: 'user', content: studentMessage }  // Current msg   │
│   ]                                                              │
│                                                                  │
│   Example final messages sent to OpenAI:                        │
│   [                                                              │
│     {                                                            │
│       role: 'system',                                           │
│       content: 'You are a patient, encouraging math tutor...'   │
│     },                                                           │
│     {                                                            │
│       role: 'user',                                             │
│       content: '[Extracted from image]\n2x + 5 = 13\n\n...'    │
│     }                                                            │
│   ]                                                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ OpenAI API Call                                                 │
│   createChatCompletion(messages, { temp: 0.7, maxTokens: 300 })│
│                                                                  │
│   OpenAI sees:                                                  │
│   - The extracted TEXT (e.g., "2x + 5 = 13")                    │
│   - NOT the LaTeX representation                                │
│   - NOT the confidence score                                    │
│   - NOT the problemType                                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ socraticEngine.ts:46-54                                         │
│   Update context with new exchange                              │
│                                                                  │
│   updatedContext = {                                            │
│     messages: [                                                 │
│       ...context.messages,                                      │
│       { role: 'user', content: studentMessage },                │
│       { role: 'assistant', content: response }                  │
│     ],                                                           │
│     hintCount: context.hintCount                                │
│   }                                                              │
│                                                                  │
│   NOTE: This updatedContext is NOT currently persisted!         │
│         It's created but not stored or used                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ chat.ts:99-111                                                  │
│   Return response to frontend                                   │
│                                                                  │
│   response = {                                                  │
│     message: result.response,                                   │
│     sessionId,                                                  │
│     timestamp: Date.now(),                                      │
│     extractedProblem: {          // Only if imageURL provided   │
│       text: visionResult.text,                                  │
│       latex: visionResult.latex,                                │
│       confidence: visionResult.confidence,                      │
│       problemType: visionResult.problemType                     │
│     }                                                            │
│   }                                                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ FRONTEND: useChat.ts:68-79                                      │
│   Display extracted problem to user                             │
│                                                                  │
│   if (response.extractedProblem) {                              │
│     addMessage({                                                │
│       role: 'system',                                           │
│       content: `📸 Extracted from image:                        │
│                 "${response.extractedProblem.text}"             │
│                                                                  │
│                 LaTeX: ${response.extractedProblem.latex}       │
│                                                                  │
│                 (Confidence: ${...confidence})`                 │
│     })                                                           │
│   }                                                              │
│                                                                  │
│   This creates a SYSTEM message visible to user                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ useChat.ts:81-85                                                │
│   Add AI response to chat                                       │
│                                                                  │
│   addMessage({                                                  │
│     role: 'assistant',                                          │
│     content: response.message                                   │
│   })                                                             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ NEXT MESSAGE: useChat.ts:49-55                                  │
│   Build conversation history for next API call                  │
│                                                                  │
│   conversationHistory = messages                                │
│     .filter(msg => msg.role !== 'system')  // EXCLUDE system!   │
│     .map(msg => ({                                              │
│       role: msg.role,                                           │
│       content: msg.content                                      │
│     }))                                                          │
│                                                                  │
│   This means:                                                   │
│   ✅ User's original message ("Here is my math problem:")       │
│   ✅ Assistant's response                                       │
│   ❌ System message with extracted LaTeX (filtered out!)        │
└─────────────────────────────────────────────────────────────────┘
```

## 🔑 Key Insights

### 1. **LaTeX Metadata is Display-Only**

The `extractedProblem.latex` field is returned to the frontend for:
- Displaying to the user what was extracted
- Future Phase 4 KaTeX rendering
- User verification/correction (future feature)

**But it is NOT used in the AI conversation.**

### 2. **Extracted Text is Prepended**

The vision extraction's **plain text** is prepended to the user's message:

```typescript
// chat.ts:80
userMessage = `[Extracted from image]\n${visionResult.text}\n\n${message}`;
```

**Example:**
- User types: "Here is my math problem:"
- Image contains: "2x + 5 = 13"
- OpenAI receives:
  ```
  [Extracted from image]
  2x + 5 = 13

  Here is my math problem:
  ```

### 3. **User Message Updated with Extracted Text** ✅ FIXED

```typescript
// useChat.ts:70-82
if (response.extractedProblem) {
  // Update the user's message to include extracted problem text
  setMessages((prev) =>
    prev.map((msg) =>
      msg.id === userMsg.id
        ? {
            ...msg,
            content: `[Extracted from image]\n${response.extractedProblem!.text}\n\n${content}`,
          }
        : msg
    )
  );
}
```

After the backend returns the extracted problem:
- ✅ User's original message is **updated** to include extracted text
- ✅ Extracted text is **available** in conversation history for all subsequent turns
- ✅ System message (📸) is also shown for user visibility
- ❌ System messages are still filtered out (they're display-only)

This ensures OpenAI has the problem text in every turn!

### 4. **Context Update is Not Persisted** (TODO)

```typescript
// socraticEngine.ts:46-54
const updatedContext: ConversationContext = {
  messages: [
    ...context.messages,
    { role: 'user', content: studentMessage },
    { role: 'assistant', content: response },
  ],
  hintCount: context.hintCount,
};

return {
  response,
  updatedContext,  // ← This is returned but never used!
};
```

The `chat.ts` endpoint **ignores** the `updatedContext` from `generateSocraticResponse()`.

Instead, the frontend rebuilds the history from scratch on each turn using `useChat.ts:49-55`.

## 📝 What Gets Sent to OpenAI?

### First Turn (with image)

```json
[
  {
    "role": "system",
    "content": "You are a patient, encouraging math tutor who uses the Socratic method..."
  },
  {
    "role": "user",
    "content": "[Extracted from image]\n2x + 5 = 13\n\nHere is my math problem:"
  }
]
```

### Second Turn (user replies) ✅ FIXED

```json
[
  {
    "role": "system",
    "content": "You are a patient, encouraging math tutor..."
  },
  {
    "role": "user",
    "content": "[Extracted from image]\n2x + 5 = 13\n\nHere is my math problem:"
  },
  {
    "role": "assistant",
    "content": "Great! I can help you with this. What are we trying to find in this equation?"
  },
  {
    "role": "user",
    "content": "We need to find x"
  }
]
```

**Notice:**
- ✅ The extracted problem text **persists** in the first user message (updated in frontend state)
- ✅ OpenAI has the problem context in **every turn**
- ❌ System messages (like "📸 Extracted...") are NOT included (display-only)
- ❌ LaTeX is never sent to OpenAI (metadata only)

## 🔄 Session State Management

### Current Implementation (In-Memory, Frontend)

```typescript
// useChat.ts:10
const [messages, setMessages] = useState<Message[]>([]);
```

**Characteristics:**
- ✅ Fast (no database calls)
- ✅ Simple implementation
- ❌ Lost on page refresh
- ❌ Not shareable across devices
- ❌ No hint count tracking

### Future Implementation (Firestore - Post-MVP)

Would store:
```typescript
{
  sessionId: string;
  userId: string;
  messages: Message[];
  metadata: {
    hintCount: number;
    currentProblem?: {
      text: string;
      latex: string;
      extractedFrom: 'image' | 'text';
    };
    startTime: number;
    lastActivity: number;
  };
}
```

## 📊 Data Flow Summary

| Data | Source | Storage | Sent to OpenAI? | Visible to User? |
|------|--------|---------|-----------------|------------------|
| **Image File** | User upload | Firebase Storage | ❌ No | ✅ Yes (preview) |
| **Download URL** | Firebase Storage | Ephemeral | ❌ No | ❌ No |
| **Extracted Text** | GPT-4 Vision | Ephemeral | ✅ Yes (prepended) | ✅ Yes (in system msg) |
| **Extracted LaTeX** | GPT-4 Vision | Ephemeral | ❌ No | ✅ Yes (in system msg) |
| **Confidence** | GPT-4 Vision | Ephemeral | ❌ No | ✅ Yes (in system msg) |
| **Problem Type** | GPT-4 Vision | Ephemeral | ❌ No | ❌ No (logged only) |
| **User Message** | User input | Frontend state | ✅ Yes | ✅ Yes |
| **AI Response** | OpenAI | Frontend state | ✅ Yes (in history) | ✅ Yes |
| **System Messages** | Frontend logic | Frontend state | ❌ No (filtered) | ✅ Yes |

## 🐛 Current Limitations

1. **No LaTeX in AI Context**: OpenAI only sees plain text "2x + 5 = 13", not the structured LaTeX
   - *This is intentional* - LaTeX is for rendering, plain text is sufficient for understanding
2. **No Problem Type Awareness**: AI doesn't know if it's linear, quadratic, etc.
   - *Future enhancement* - Could prepend problem type to help guide responses
3. **No Confidence Awareness**: AI doesn't know if extraction was high/medium/low confidence
   - *Future enhancement* - Could adjust prompting based on confidence level
4. **Session Not Persisted**: Lost on refresh
   - *Phase 3 enhancement* - Will add Firestore persistence
5. **No Hint Count Tracking**: Line 93 in chat.ts is hardcoded to 0
   - *Phase 3 enhancement* - Needs session state in database

~~6. **Extracted Problem Lost After First Turn**~~ ✅ **FIXED** - Frontend now updates user message to include extracted text

## 🔮 Future Enhancements

### Phase 3: Add Problem Type to Context

```typescript
// chat.ts
if (visionResult) {
  userMessage = `[Problem Type: ${visionResult.problemType}]
                 [Extracted from image]
                 ${visionResult.text}

                 ${message}`;
}
```

### Phase 3: Track Hint Count

Store hint count in Firestore session state and pass to Socratic engine.

### Phase 4: LaTeX Rendering

Use `extractedProblem.latex` to render beautiful math in the UI with KaTeX.

## 📚 Related Files

- `functions/src/api/chat.ts` - Main chat endpoint (lines 63-85, 99-111)
- `functions/src/tutor/socraticEngine.ts` - Builds OpenAI messages (lines 28-33)
- `frontend/src/hooks/useChat.ts` - Manages conversation state (lines 49-55, 68-79)
- `functions/src/vision/imageProcessor.ts` - Extracts text/LaTeX from images
