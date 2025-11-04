# Chat System Changes

## 2025-11-04: AI Tools for Validation (Task 3.3)

### Feature
Added OpenAI function calling tools using Zod schemas for AI-driven tutoring.

**Tools Implemented:**
1. ✅ `check_answer` - Validate answers and assess understanding
2. ✅ `generate_hint` - Create progressive hints (levels 1-3)
3. ✅ `assess_progress` - Evaluate student progress and recommend actions

**Key Innovation:**
AI now **decides** when to validate, hint, or assess - enabling truly adaptive tutoring.

**What is Zod:**
TypeScript-first schema validation library for defining and validating function parameters:
```typescript
const schema = z.object({
  studentAnswer: z.string().describe('The student\'s answer'),
  hintLevel: z.number().min(1).max(3),
});
type Params = z.infer<typeof schema>; // TypeScript types!
```

**Implementation:**
```typescript
// AI decides to call tools
const completion = await createChatCompletionWithTools(messages, tools, {
  toolChoice: 'auto' // AI decides when to use tools
});

if (completion.tool_calls) {
  // Execute each tool
  for (const toolCall of completion.tool_calls) {
    const result = await executeTool(
      toolCall.function.name,
      JSON.parse(toolCall.function.arguments)
    );
    // Add result to conversation...
  }
  // Get final response...
}
```

**Tool: check_answer**
- Wraps hybrid validation (Task 3.2)
- Returns: correctness, understanding, misconceptions, nextSteps
- AI uses when: Student provides an answer

**Tool: generate_hint**
- Level 1: Gentle guiding question
- Level 2: Concrete hint
- Level 3: Direct guidance
- AI uses when: Student is stuck or requests help

**Tool: assess_progress**
- Tracks attempt count
- States: making_progress, struggling, nearly_there, needs_reset
- Recommends: continue, escalate hints, offer solution
- AI uses when: Determining if student needs different approach

**Files Added:**
- `functions/src/tutor/tools.ts` - Tool definitions with Zod schemas
- `functions/src/tutor/socraticEngineWithTools.ts` - AI-driven engine
- `functions/tests/tools-test.ts` - Test suite
- `.devdocs/trace-chat/ai-tools.md` - Complete documentation

**Files Modified:**
- `functions/src/services/openai.ts` - Added `createChatCompletionWithTools()`
- `functions/package.json` - Added `test:tools` script

**Enhanced System Prompt:**
```
You have access to these tools:
1. check_answer - Validate student answers and assess understanding
2. generate_hint - Create progressive hints (levels 1-3)
3. assess_progress - Evaluate overall problem-solving progress

Use these tools strategically:
- Call check_answer when student provides an answer
- Call generate_hint when student is stuck or requests help
- Call assess_progress to determine if student needs different approach
```

**Example Flow:**
```
User: "I think x = 8"
  ↓
AI: "This is an answer, let me validate"
  → Calls: check_answer({ studentAnswer: "8", correctAnswer: "4", ... })
  → Result: { isCorrect: false, partiallyCorrect: true, misconceptions: [...] }
  ↓
AI Response: "You're on the right track! You correctly subtracted 5.
              But we have 2x = 8, not x = 8. What should we do next?"
```

**Testing:**
```bash
npm run test:tools  # Makes real OpenAI API calls
```

**Cost:**
- check_answer: ~$0.0015 per call (hybrid validation)
- generate_hint: ~$0.001 per call (GPT-4o)
- assess_progress: Free (local heuristics)
- Total: ~$0.002-0.003 per message with tools

**Performance:**
- Adds 1-2 extra API calls when tools used
- Increases latency by 1-2 seconds
- AI only calls tools when needed (not every message)

**Comparison:**
| Feature | Original Engine | With Tools |
|---------|----------------|------------|
| Validation | Always automatic | AI decides |
| Hints | Not implemented | AI generates (3 levels) |
| Progress | No tracking | AI assesses |
| Control | Code-driven | AI-driven |
| Cost | Lower | Higher |
| Adaptability | Fixed | Dynamic |

**Current Status:**
- ✅ Both engines available
- ✅ Chat API uses original (backward compatible)
- ✅ Tools engine ready for opt-in usage
- ⏳ Not yet default (awaiting integration testing)

**Known Limitations:**
- Tool calling adds overhead (cost + latency)
- AI might not always call tools optimally
- Generated hints may vary in quality
- Progress assessment uses simple heuristics

**Future Work (Phase 3.4+):**
- Task 3.4: Hint count tracking and escalation
- Task 3.5: Problem type-specific handlers
- Task 3.6: Multi-step reasoning flow
- Hint caching for common patterns
- LLM-based progress assessment
- Personalization based on student history

**Documentation:**
See [`.devdocs/trace-chat/ai-tools.md`](./ai-tools.md) for:
- Detailed tool schemas and usage
- Zod examples and patterns
- Integration guide
- Testing instructions
- Cost optimization tips
- Comparison of engines
- Future enhancement plans

---

## 2025-11-04: Hybrid Validation System (Task 3.2)

### Feature
Added hybrid validation combining math.js with LLM-based conceptual assessment for partial credit and better guidance.

**Strategy:**
1. **Math.js first** (fast, deterministic, free)
2. **LLM when needed** (wrong answers, low confidence, assess understanding)
3. **Combine results** (70% math, 30% LLM confidence)

**Capabilities:**
- ✅ Partial credit based on conceptual understanding
- ✅ Misconception detection
- ✅ Suggested next steps for students
- ✅ Smart LLM usage (skips when math is confident)
- ✅ Enhanced Socratic prompts with validation context

**Decision Logic:**
```
Run LLM when:
- Math confidence < 80%
- Answer is wrong (want partial credit assessment)
- Has problem context (can assess understanding)

Skip LLM when:
- Math says correct with high confidence
- No problem context available
- Explicitly disabled (skipLLM: true)
```

**Partial Credit Scale:**
- Correct answer: 100%
- Wrong answer, good understanding: 70%
- Wrong answer, partial understanding: 40-50%
- Wrong answer, poor understanding: 10%

**Implementation:**
```typescript
// Hybrid validation with context
const result = await checkResponse(
  studentMessage,
  expectedAnswer,
  {
    problem: problemText,
    problemType: 'linear',
    conversationHistory: messages,
    tolerance: 0.001,
  }
);

// Rich validation result
if (result.isCorrect) {
  // Mathematically correct
} else if (result.partiallyCorrect) {
  // Wrong but shows understanding (partial credit)
} else {
  // Poor understanding
}
```

**Enhanced System Prompts:**
```
VALIDATION CONTEXT:
- Student's answer is INCORRECT but shows partial understanding
- Partial credit: 70%
- Misconceptions: forgot to divide both sides
- Guide them toward the correct answer. They're on the right track!
```

**Files Added:**
- `functions/src/validation/llmValidator.ts` - LLM conceptual assessment
- `functions/src/validation/responseChecker.ts` - Hybrid orchestration
- `functions/tests/hybrid-validation-test.ts` - Test suite (uses real API)
- `.devdocs/trace-chat/hybrid-validation.md` - Complete documentation

**Files Modified:**
- `functions/src/validation/index.ts` - Export hybrid functions
- `functions/src/tutor/socraticEngine.ts` - Use hybrid validation
- `functions/package.json` - Added `test:hybrid` script

**Performance:**
- Math-only: ~5ms (90% of correct answers)
- Hybrid: ~500-1500ms (wrong answers needing assessment)
- Cost: ~$0.0015 per LLM validation call

**Testing:**
```bash
npm run test:hybrid  # Note: Makes real OpenAI API calls
```

**Results:**
- ✅ Correct answers use fast math-only path
- ✅ Wrong answers assessed for understanding
- ✅ Partial credit awarded appropriately
- ✅ Misconceptions detected for better hints
- ✅ AI tutor receives rich validation context

**Known Limitations:**
- LLM can vary slightly between runs (temp=0.3 helps)
- Adds latency for wrong answers (~1s)
- Requires problem context for understanding assessment
- Costs money for LLM calls (~$0.0015 each)

**Future Integration (Not Implemented Yet):**
- Task 3.3: AI function calling tools (`validateAnswer`, `assessUnderstanding`)
- Task 3.4: Hint generation based on misconceptions
- Task 3.5: Problem type-specific handlers
- Task 3.6: Multi-step reasoning flow

**Why This Approach:**
The full Socratic engine (Tasks 3.3-3.6) is NOT implemented yet. This hybrid validation provides the **foundation**:
- Validates correctness
- Assesses understanding
- Detects misconceptions
- Enables partial credit

Future tasks will build on this foundation with:
- Hint count tracking
- AI-driven function calling
- Progressive hint escalation
- Problem type awareness
- Multi-step reasoning

**Documentation:**
See [`.devdocs/trace-chat/hybrid-validation.md`](./hybrid-validation.md) for complete details on:
- Architecture and strategy
- When LLM runs vs skipped
- Confidence scoring formula
- Partial credit calculation
- Integration with Socratic engine
- Limitations and future work
- Relation to full Socratic engine (Tasks 3.3-3.6)

---

## 2025-11-04: Math Validation Service (Task 3.1)

### Feature
Added math validation service to check student answers and provide better feedback.

**Capabilities:**
- ✅ Validates mathematical equivalence (e.g., "x = 4" = "4", "1/2" = "0.5")
- ✅ Supports fractions, decimals, algebraic expressions
- ✅ Generous tolerance for numeric comparisons (default: 0.001)
- ✅ Multiple validation methods: symbolic, numeric, exact
- ✅ Integrated into Socratic engine for better AI responses
- ⚠️ Step validation (conservative, needs enhancement)

**Implementation:**
```typescript
// Backend validates student response
if (context.currentProblem?.expectedAnswer) {
  validationResult = validateEquivalence(
    studentMessage,
    context.currentProblem.expectedAnswer,
    { problemType: context.currentProblem.problemType, tolerance: 0.001 }
  );

  // Enhance system prompt based on validation
  if (validationResult.isCorrect) {
    enhancedSystemPrompt += "\n\nIMPORTANT: The student's latest answer is CORRECT...";
  } else {
    enhancedSystemPrompt += "\n\nIMPORTANT: The student's latest answer is INCORRECT...";
  }
}
```

**Files Added:**
- `functions/src/validation/types.ts` - Type definitions
- `functions/src/validation/mathValidator.ts` - Core validation logic
- `functions/src/validation/index.ts` - Main exports
- `functions/tests/validation-test.ts` - Manual test suite
- `.devdocs/validation-service.md` - Complete documentation

**Files Modified:**
- `functions/src/tutor/socraticEngine.ts:1-107` - Added validation integration
- `functions/src/api/chat.ts:15-43,49,98-129` - Added validation in request/response
- `functions/package.json:14` - Added `test:validation` script

**Testing:**
```bash
npm run test:validation
✅ 23/26 tests passing
- Linear equations: ✅ All pass
- Fractions: ✅ All pass
- Algebraic expressions: ✅ Most pass
- Step validation: ⚠️ Needs improvement (Phase 3.2)
- Edge cases: ✅ All pass
```

**Results:**
- ✅ AI tutor now knows if student answer is correct
- ✅ Provides better, validation-informed guidance
- ✅ Uses confidence levels to adjust response
- ✅ Generous tolerance prevents false negatives
- ✅ Works with current problem types

**Known Limitations:**
- Step validation is conservative (returns errors for complex cases)
- Some symbolic transformations not recognized (e.g., `3x` vs `x + x + x`)
- No hint generation yet (coming in Phase 3.2)

**Next Steps:**
- Phase 3.2: Hint count tracking
- Phase 3.3: Problem type handlers
- Phase 3.4: Enhanced step validation

---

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
