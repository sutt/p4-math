## AI Tools for Validation (Task 3.3)

**Implementation Date**: 2025-11-04
**Status**: ✅ Complete
**Related Tasks**: 3.1 (Math Validation), 3.2 (Hybrid Validation)

## Overview

AI Tools provide OpenAI function calling capabilities for the Socratic tutor. The AI can now autonomously decide when to:
1. Validate student answers
2. Generate progressive hints
3. Assess overall progress

This enables **AI-driven tutoring** where the model chooses the best tool for each situation.

## What is Zod?

**Zod** is a TypeScript-first schema validation library used to define and validate function parameters.

**Key Features:**
- Runtime type validation
- TypeScript type inference
- Used by OpenAI for function calling schemas
- Already installed in project (`package.json`)

**Example:**
```typescript
import { z } from 'zod';

const schema = z.object({
  name: z.string(),
  age: z.number().min(0),
});

type User = z.infer<typeof schema>; // { name: string; age: number }
schema.parse({ name: "Alice", age: 25 }); // ✅ Valid
```

## Architecture

### Three AI Tools

```
┌─────────────────────────────────────────────────────────┐
│                    OPENAI GPT-4o                        │
│                                                         │
│  Decides when to call tools based on conversation      │
└──────────────┬────────────┬─────────────┬──────────────┘
               │            │             │
        ┌──────▼───────┐   │             │
        │check_answer  │   │             │
        │              │   │             │
        │ - Validates  │   │             │
        │ - Assesses   │   │             │
        │ - Detects    │   │             │
        │   misconcep. │   │             │
        └──────────────┘   │             │
                    ┌──────▼──────────┐  │
                    │generate_hint     │  │
                    │                  │  │
                    │ - Level 1-3      │  │
                    │ - Progressive    │  │
                    │ - Context-aware  │  │
                    └──────────────────┘  │
                                  ┌───────▼──────────┐
                                  │assess_progress    │
                                  │                   │
                                  │ - Track attempts  │
                                  │ - Recommend action│
                                  │ - Encouragement   │
                                  └───────────────────┘
```

### Decision Flow

```
User: "I think x = 8"
       ↓
   OpenAI sees:
   - Tools available
   - Conversation history
   - System prompt with problem context
       ↓
   AI decides: "This looks like an answer, let me validate it"
       ↓
   Calls: check_answer({ studentAnswer: "8", correctAnswer: "4", ... })
       ↓
   Receives: { isCorrect: false, partiallyCorrect: true, ... }
       ↓
   Generates response using validation result:
   "You're on the right track! You correctly subtracted 5 to get 8.
    But remember, we have 2x = 8, not x = 8. What should we do next?"
```

## Implementation Files

```
functions/src/tutor/
├── tools.ts                     # Tool definitions and execution (NEW)
├── socraticEngineWithTools.ts   # AI-driven engine (NEW)
└── socraticEngine.ts            # Original (still used as fallback)

functions/src/services/
└── openai.ts                    # Added createChatCompletionWithTools()

functions/tests/
└── tools-test.ts                # Tool testing (NEW)
```

## Tool Definitions

### 1. check_answer

**Purpose**: Validate student answer and assess conceptual understanding

**Schema:**
```typescript
{
  studentAnswer: string;          // Required
  correctAnswer: string;          // Required
  problemText?: string;           // Optional (for context)
  problemType?: 'linear' | ...;   // Optional
}
```

**Returns:**
```json
{
  "isCorrect": false,
  "partiallyCorrect": true,
  "confidence": 0.85,
  "conceptualUnderstanding": "good",
  "partialCredit": 0.7,
  "feedback": "You're on the right track!",
  "reasoning": "...",
  "misconceptions": ["forgot to divide both sides"],
  "nextSteps": ["Divide both sides by 2"],
  "validationMethod": "hybrid"
}
```

**Wraps**: `checkResponse()` from hybrid validation (Task 3.2)

**When AI Uses It**: Student provides an answer to validate

### 2. generate_hint

**Purpose**: Create progressive hints based on level and context

**Schema:**
```typescript
{
  hintLevel: 1 | 2 | 3;           // Required (1=gentle, 2=concrete, 3=direct)
  problemText: string;            // Required
  studentProgress?: string;       // Optional
  misconceptions?: string[];      // Optional
}
```

**Hint Levels:**
- **Level 1**: Gentle guiding question
  - Example: "What operation would help us isolate x?"
- **Level 2**: Concrete hint
  - Example: "Try subtracting 5 from both sides first."
- **Level 3**: Direct guidance
  - Example: "Subtract 5 from both sides to get 2x = 8, then divide by 2."

**Returns:**
```json
{
  "hintLevel": 2,
  "hint": "Try subtracting 5 from both sides first.",
  "suggestion": "Provide this concrete hint if the student is still stuck."
}
```

**When AI Uses It**: Student is stuck or explicitly requests help

### 3. assess_progress

**Purpose**: Evaluate overall problem-solving progress and recommend next steps

**Schema:**
```typescript
{
  problemText: string;            // Required
  conversationSummary: string;    // Required
  attemptsCount: number;          // Required
}
```

**Returns:**
```json
{
  "status": "struggling",
  "recommendedAction": "Provide more direct guidance or escalate hint level.",
  "shouldEscalateHint": true,
  "shouldOfferSolution": false,
  "encouragement": "I can see you're working hard on this. Let's try a different approach together."
}
```

**Progress States:**
- `making_progress` (< 3 attempts): Continue Socratic questioning
- `struggling` (3-4 attempts): Escalate hints, provide more guidance
- `nearly_there`: Gentle encouragement, minimal guidance
- `needs_reset` (5+ attempts): Consider breaking down problem or showing solution

**When AI Uses It**: Determining if student needs different approach or more help

## Integration

### Function Calling with OpenAI

```typescript
// In socraticEngineWithTools.ts
const completion = await createChatCompletionWithTools(
  messages,
  tools, // Array of tool definitions
  {
    temperature: 0.7,
    toolChoice: 'auto', // Let AI decide when to call
  }
);

// If AI calls tools
if (completion.tool_calls) {
  for (const toolCall of completion.tool_calls) {
    const result = await executeTool(
      toolCall.function.name,
      JSON.parse(toolCall.function.arguments),
      conversationHistory
    );

    // Add tool result to conversation
    messages.push({
      role: 'tool',
      content: result,
      tool_call_id: toolCall.id,
      name: toolCall.function.name,
    });
  }

  // Get final response after tool execution
  const finalResponse = await createChatCompletionWithTools(messages, tools, {
    toolChoice: 'none' // Don't call tools again
  });
}
```

### Enhanced System Prompt

When AI has tools available, the system prompt includes:

```
CURRENT PROBLEM CONTEXT:
- Problem: 2x + 5 = 13
- Expected Answer: 4
- Problem Type: linear
- Hints Given: 0

You have access to these tools:
1. check_answer - Validate student answers and assess understanding
2. generate_hint - Create progressive hints (levels 1-3)
3. assess_progress - Evaluate overall problem-solving progress

Use these tools strategically:
- Call check_answer when student provides an answer
- Call generate_hint when student is stuck or requests help
- Call assess_progress to determine if student needs different approach

Remember: Use Socratic questioning. Guide, don't tell.
```

## Usage Examples

### Example 1: AI Validates Answer

**Conversation:**
```
User: "I think x = 4"
```

**AI Decision:**
```
This looks like an answer. Let me validate it.
→ Calls: check_answer({ studentAnswer: "4", correctAnswer: "4", ... })
```

**Tool Result:**
```json
{
  "isCorrect": true,
  "confidence": 1.0,
  "conceptualUnderstanding": "good",
  "feedback": "Correct!"
}
```

**AI Response:**
```
"Excellent! You got it right! Can you walk me through how you solved it?"
```

### Example 2: AI Generates Hint

**Conversation:**
```
User: "I'm stuck. I don't know what to do."
```

**AI Decision:**
```
Student is stuck. Let me generate a Level 1 hint.
→ Calls: generate_hint({ hintLevel: 1, problemText: "2x + 5 = 13", ... })
```

**Tool Result:**
```json
{
  "hint": "What operation is being performed on x? What's the opposite operation?",
  "hintLevel": 1
}
```

**AI Response:**
```
"What operation is being performed on x? What's the opposite operation?"
```

### Example 3: AI Assesses Progress

**Conversation:**
```
User: (attempts answer for 4th time, still wrong)
```

**AI Decision:**
```
Student has made 4 attempts. Let me assess their progress.
→ Calls: assess_progress({ attemptsCount: 4, ... })
```

**Tool Result:**
```json
{
  "status": "struggling",
  "shouldEscalateHint": true,
  "encouragement": "I can see you're working hard on this..."
}
```

**AI Response:**
```
"I can see you're working hard on this. Let's try a different approach together.
 Let me give you a more concrete hint: [Level 3 hint]"
```

## Comparison: Original vs With Tools

### Original Engine (socraticEngine.ts)

- **Validation**: Always runs automatically
- **Hints**: Not implemented
- **Progress**: No tracking
- **Control**: Code-driven

**Flow:**
```
User message → Validate (if expectedAnswer) → Generate response
```

### With Tools (socraticEngineWithTools.ts)

- **Validation**: AI decides when to call
- **Hints**: AI generates based on level
- **Progress**: AI assesses and adapts
- **Control**: AI-driven

**Flow:**
```
User message → AI decides:
  - Call check_answer?
  - Call generate_hint?
  - Call assess_progress?
  → Generate response using tool results
```

### When to Use Which

**Use Original Engine When:**
- Simple validation needed
- Deterministic behavior required
- Cost/latency is critical
- Testing without AI complexity

**Use Tools Engine When:**
- AI should decide when to validate
- Progressive hints needed
- Adaptive tutoring required
- Full Socratic method desired

**Current Status:**
- Both engines available
- Chat API still uses original (backward compatible)
- Tools engine ready for opt-in usage

## Testing

### Manual Test Suite

```bash
npm run test:tools
```

**Tests:**
1. check_answer with correct and partial answers
2. generate_hint at all three levels
3. assess_progress at different attempt counts

**Note**: Makes real OpenAI API calls (requires `OPENAI_API_KEY`)

## Configuration

### Tool Parameters

All configurable in `tools.ts`:

```typescript
// Hint generation temperature
temperature: 0.7  // Balance creativity with consistency

// Max tokens for hints
maxTokens: 150   // Concise but complete

// Progress thresholds
attemptsCount >= 3  // Struggling
attemptsCount >= 5  // Needs reset
```

### Cost Optimization

**Per Conversation:**
- check_answer: ~$0.0015 (hybrid validation with LLM)
- generate_hint: ~$0.001 (GPT-4o, ~150 tokens)
- assess_progress: Free (local heuristics)

**Total**: ~$0.002-0.003 per message with tool use

**Optimization Tips:**
1. AI only calls tools when needed (not every message)
2. Use original engine for simple cases
3. Cache hint generation results
4. Use local progress assessment (no LLM)

## Limitations & Future Work

### Current Limitations

1. **Tool Calling Overhead**
   - Adds 1-2 extra API calls per tool use
   - Increases latency by 1-2 seconds
   - Costs more than direct validation

2. **AI Decision Making**
   - AI might not call tools when it should
   - Might call tools unnecessarily
   - Requires good system prompt tuning

3. **Hint Quality**
   - Generated hints may vary
   - Not always aligned with curriculum
   - No hint caching yet

4. **Progress Assessment**
   - Simple heuristics only
   - Could use LLM for better assessment
   - No personalization yet

### Planned Enhancements (Phase 3.4+)

1. **Hint Count Tracking (Task 3.4)**
   - Track hints per session
   - Escalate based on count
   - Store in context

2. **Problem Type Handlers (Task 3.5)**
   - Specialized validation per type
   - Type-specific hints
   - Domain-specific guidance

3. **Multi-Step Reasoning (Task 3.6)**
   - Track solution steps
   - Validate intermediate steps
   - Guide through complex problems

4. **Enhanced Progress Assessment**
   - Use LLM for better assessment
   - Personalize based on student history
   - Adaptive difficulty

5. **Hint Caching**
   - Cache generated hints
   - Reuse common patterns
   - Reduce cost and latency

## Zod Schema Examples

### Basic Schema

```typescript
const answerSchema = z.object({
  answer: z.string(),
  confidence: z.number().min(0).max(1),
});

type Answer = z.infer<typeof answerSchema>;
// { answer: string; confidence: number }
```

### With Validation

```typescript
const problemSchema = z.object({
  type: z.enum(['linear', 'quadratic']),
  difficulty: z.number().min(1).max(10),
  text: z.string().min(1),
});

// Throws if invalid
const problem = problemSchema.parse({
  type: 'linear',
  difficulty: 5,
  text: '2x + 5 = 13'
});
```

### Optional Fields

```typescript
const hintSchema = z.object({
  level: z.number(),
  misconceptions: z.array(z.string()).optional(),
  context: z.string().optional(),
});
```

### Descriptions for AI

```typescript
const toolSchema = z.object({
  studentAnswer: z.string()
    .describe('The student\'s answer to validate'),
  problemType: z.enum(['linear', 'quadratic'])
    .describe('Type of math problem'),
});

// Description appears in OpenAI function definition
```

## Related Documentation

- [Hybrid Validation](./hybrid-validation.md) - Task 3.2
- [Math Validation](../../validation-service.md) - Task 3.1
- [Starter Tasks](../../starter/starter-tasks.md) - Phase 3 overview

## Changelog

### 2025-11-04 - Initial Implementation
- Created `tools.ts` with 3 tools and Zod schemas
- Created `socraticEngineWithTools.ts` for AI-driven tutoring
- Added `createChatCompletionWithTools()` to OpenAI service
- Created test suite (`test:tools`)
- Documented all tools and usage patterns
