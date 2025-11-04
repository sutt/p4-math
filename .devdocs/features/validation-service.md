# Math Validation Service

**Task 3.1 Implementation**

## Overview

The Math Validation Service uses `mathjs` to validate student answers and intermediate steps. It's integrated into the chat flow to help the AI tutor provide better, more accurate feedback.

## Features

### ✅ What Works Well

1. **Equivalence Validation**
   - Exact matches: `4` = `4`
   - Variable assignments: `x = 4` = `4`
   - Expression evaluation: `2+2` = `4`
   - Fractions: `1/2` = `0.5`, `2/4` = `1/2`
   - Decimals with tolerance: `3.999` ≈ `4`
   - Algebraic simplification: `2x + 4` = `4 + 2x`
   - Exponents: `x^2` = `x*x`
   - Order of operations: `(2+3)*4` = `20`

2. **Validation Methods**
   - **Symbolic** (100% confidence): Exact mathematical equivalence
   - **Numeric** (95% confidence): Numeric comparison with tolerance
   - **Exact** (80% confidence): String comparison fallback

3. **Generous Tolerance**
   - Default tolerance: 0.001
   - Accepts repeating decimals: `10/3` ≈ `3.333`
   - Handles floating-point precision

### ⚠️ Known Limitations

1. **Step Validation**
   - Equation balance checking needs improvement
   - Current implementation is conservative (returns error for complex cases)
   - Will be enhanced in future phases

2. **Some Symbolic Transformations**
   - `3x` vs `x + x + x` not recognized as equivalent
   - `2(x+3)` vs `2x+6` requires explicit expansion
   - These edge cases rarely occur in student responses

## Architecture

### Files

```
functions/src/validation/
├── types.ts           # TypeScript interfaces
├── mathValidator.ts   # Core validation logic
└── index.ts          # Main exports
```

### Integration Flow

```
User message
    ↓
Chat API (chat.ts)
    ↓ (passes currentProblem with expectedAnswer)
Socratic Engine (socraticEngine.ts)
    ↓ (validates student's response)
Validation Service (mathValidator.ts)
    ↓ (returns ValidationResult)
Enhanced System Prompt
    ↓ (tells AI if answer is correct/incorrect)
OpenAI GPT-4o
    ↓
Socratic response (with validation-informed guidance)
```

## API Reference

### `validateEquivalence()`

Checks if two expressions are mathematically equivalent.

```typescript
function validateEquivalence(
  studentAnswer: string,
  correctAnswer: string,
  context?: ValidationContext
): ValidationResult
```

**Parameters:**
- `studentAnswer`: The student's response
- `correctAnswer`: The expected correct answer
- `context`: Optional validation context
  - `problemType`: Type of problem (linear, quadratic, etc.)
  - `tolerance`: Numeric comparison tolerance (default: 0.001)

**Returns:**
```typescript
{
  isCorrect: boolean;
  confidence: number; // 0-1
  feedback?: string;
  normalizedAnswer?: string;
  details?: {
    studentValue?: string | number;
    expectedValue?: string | number;
    method?: 'exact' | 'numeric' | 'symbolic';
    error?: string;
  };
}
```

**Examples:**
```typescript
validateEquivalence('4', '4')
// → { isCorrect: true, confidence: 1.0, method: 'symbolic' }

validateEquivalence('x = 4', '4')
// → { isCorrect: true, confidence: 1.0, method: 'symbolic' }

validateEquivalence('1/2', '0.5')
// → { isCorrect: true, confidence: 1.0, method: 'symbolic' }

validateEquivalence('5', '4')
// → { isCorrect: false, confidence: 0.9, method: 'numeric' }
```

### `validateStep()`

Validates if a mathematical step is valid (transformation from previous expression to current).

```typescript
function validateStep(
  previousExpression: string,
  currentExpression: string,
  context?: ValidationContext
): StepValidationResult
```

**Parameters:**
- `previousExpression`: The student's previous step
- `currentExpression`: The student's current step
- `context`: Optional validation context

**Returns:**
```typescript
{
  isValid: boolean;
  isCorrectDirection: boolean; // Is the step moving toward solution?
  confidence: number;
  feedback?: string;
  details?: {
    operation?: string;
    error?: string;
  };
}
```

**Note:** Step validation is currently limited and returns conservative results for complex equations. It works best for simple transformations.

### `validateMultipleChoice()`

Validates student answer against multiple possible correct answers.

```typescript
function validateMultipleChoice(
  studentAnswer: string,
  possibleAnswers: string[],
  context?: ValidationContext
): ValidationResult
```

Returns the best match from all possible answers.

## Usage in Socratic Engine

The validation service is automatically integrated into the Socratic engine:

1. **Frontend sends problem context:**
   ```typescript
   {
     sessionId: "...",
     message: "I think x = 4",
     currentProblem: {
       text: "2x + 5 = 13",
       expectedAnswer: "4",
       problemType: "linear"
     }
   }
   ```

2. **Backend validates and enhances prompt:**
   ```typescript
   // If correct:
   "IMPORTANT: The student's latest answer is CORRECT (confidence: 1.00).
    Acknowledge this and guide them to understand why..."

   // If incorrect:
   "IMPORTANT: The student's latest answer is INCORRECT (confidence: 0.90).
    Don't tell them directly it's wrong, but guide them to discover the error..."
   ```

3. **Response includes validation:**
   ```typescript
   {
     message: "Great job! That's correct. Can you explain why x = 4?",
     validation: {
       isCorrect: true,
       confidence: 1.0,
       feedback: "Correct!"
     }
   }
   ```

## Testing

Run validation tests manually:
```bash
npm run test:validation
```

View test results for:
- Linear equations
- Fractions
- Algebraic expressions
- Step validation
- Edge cases

## Configuration

### Default Tolerance

Tolerance for numeric comparisons is set to `0.001`:

```typescript
const tolerance = context.tolerance ?? 0.001;
```

This is generous enough to accept:
- `3.999` ≈ `4`
- `10/3` ≈ `3.333`
- Floating-point precision errors

### Confidence Levels

- **Symbolic match**: 1.0 (100%)
- **Numeric match**: 0.95 (95%)
- **String match**: 0.8 (80%)
- **Uncertain**: 0.5-0.7 (50-70%)

The AI tutor uses these confidence levels to adjust its response.

## Limitations & Future Work

### Current Limitations

1. **Step Validation**: Conservative for complex equations
2. **Some symbolic transformations**: Not all equivalent forms recognized
3. **No hint generation**: Validation only, no specific hints yet

### Planned Enhancements (Phase 3.2+)

1. **Improved step validation**
   - Better equation balance checking
   - Recognize more transformation patterns
   - Validate multi-step sequences

2. **Hint generation**
   - Use validation to generate targeted hints
   - Progressive hint levels based on error type

3. **Problem type awareness**
   - Different validation strategies for different problem types
   - Domain-specific rules (geometry, word problems, etc.)

## Examples from Test Suite

### Successful Validations

```
✅ "x = 4" = "4"             (symbolic, 100%)
✅ "2+2" = "4"               (symbolic, 100%)
✅ "1/2" = "0.5"             (symbolic, 100%)
✅ "2/4" = "1/2"             (symbolic, 100%)
✅ "2x + 4" = "4 + 2x"       (symbolic, 100%)
✅ "x^2" = "x*x"             (symbolic, 100%)
✅ "(2+3)*4" = "20"          (symbolic, 100%)
```

### Edge Cases Handled

```
✅ "0" = "0"                 (zero)
✅ "-5" = "-5"               (negative)
✅ "3.999" ≈ "4"             (within tolerance)
✅ "10/3" ≈ "3.333"          (repeating decimal)
```

## Logging

Validation results are logged for debugging:

```typescript
logger.info('Validation result', {
  isCorrect: validationResult.isCorrect,
  confidence: validationResult.confidence,
  method: validationResult.details?.method,
});
```

View logs:
```bash
npm run logs
```

Filter for validation:
```bash
firebase functions:log --only chat | grep "Validation result"
```

## Related Documentation

- [Chat System Architecture](./trace-chat/README.md)
- [Test Problem Dataset](../functions/tests/fixtures/README.md)
- [Starter Tasks](./starter-tasks.md) - See Phase 3 for upcoming validation work
