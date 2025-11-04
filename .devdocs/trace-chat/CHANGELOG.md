# Chat System Changes

## 2024-11-04: Fixed OCR Problem Persistence

### Issue
OCR-extracted problem text was only available in the first turn, not subsequent turns.

**Problem:**
- User uploads image with "2x + 5 = 13"
- Backend extracts text and sends to OpenAI ✅
- Frontend stores user's original message: "Here is my problem" ❌
- Second turn: OpenAI doesn't have the problem text ❌

**Root Cause:**
Backend modified the message before sending to OpenAI, but frontend wasn't aware of this modification.

### Fix
Updated `frontend/src/hooks/useChat.ts` to update the user's message content after receiving the extracted problem.

**Changes:**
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

  // Also show system message for user visibility
  addMessage({ role: 'system', content: '📸 Extracted...' });
}
```

**Result:**
- ✅ Extracted problem text now available in **all subsequent turns**
- ✅ OpenAI has full problem context throughout conversation
- ✅ User's message updated in frontend state
- ✅ System message still shown for user visibility

### Files Modified
- `frontend/src/hooks/useChat.ts:25-94`
- `.devdocs/trace-chat/ocr-to-session-flow.md` (documentation updated)

### Testing
Build succeeded with no errors:
```bash
npm run build
✓ built in 1.49s
```

### Impact
**Before:**
```json
// Turn 2 - OpenAI doesn't have problem context
[
  { "role": "user", "content": "Here is my problem\n[Image uploaded]" },
  { "role": "assistant", "content": "..." },
  { "role": "user", "content": "I need to subtract 5" }
]
```

**After:**
```json
// Turn 2 - OpenAI has full problem context
[
  { "role": "user", "content": "[Extracted from image]\n2x + 5 = 13\n\nHere is my problem" },
  { "role": "assistant", "content": "..." },
  { "role": "user", "content": "I need to subtract 5" }
]
```

### Related
- Issue reported by user during documentation review
- Documented in `ocr-to-session-flow.md` section 3
