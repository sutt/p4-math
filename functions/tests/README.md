# P4-Math Test Problem Dataset

Comprehensive test dataset for the P4-Math AI Tutor, covering 5 problem types with 31 total problems.

## 📊 Dataset Overview

**Total Problems**: 31

### By Type
- **Linear Equations**: 6 problems (e.g., `2x + 5 = 13`)
- **Quadratic Equations**: 6 problems (e.g., `x² - 5x + 6 = 0`)
- **Word Problems**: 6 problems (e.g., age, money, consecutive integers)
- **Fractions**: 6 problems (e.g., `1/2 + 1/3`)
- **Geometry**: 7 problems (e.g., area, perimeter, Pythagorean theorem)

### By Difficulty
- **Easy**: 10 problems (basic concepts, single-step solutions)
- **Medium**: 14 problems (multi-step, requires understanding)
- **Hard**: 7 problems (complex, multiple concepts combined)

## 🎯 Problem Structure

Each problem includes:

```typescript
{
  id: string;                    // Unique identifier (e.g., "linear-001")
  type: ProblemType;             // linear, quadratic, word_problem, fractions, geometry
  difficulty: DifficultyLevel;   // easy, medium, hard

  problem: {
    text: string;                // Plain text problem statement
    latex: string;               // KaTeX-compatible LaTeX (no delimiters)
  };

  solution: {
    answer: string;              // Final answer
    steps: string[];             // Step-by-step solution
  };

  studentResponses: {
    correct: string[];           // Valid correct answers in various formats
    incorrect: string[];         // Common wrong answers
    partial: string[];           // Partially correct (on the right track)
  };

  socraticFlow: {
    initialQuestions: string[];  // Questions tutor should ask first
    hints: {
      level1: string[];          // Gentle guiding questions
      level2: string[];          // More direct hints
      level3: string[];          // Very direct guidance (but no answer)
    };
  };

  edgeCases?: {
    misconception?: string;      // Common student misconception
    multipleApproaches?: boolean;// Multiple valid solution paths
    notes?: string;              // Additional testing notes
  };
}
```

## 🔧 Usage

### Manual Test Tool

View and explore the dataset using the CLI:

```bash
cd functions

# Show overview of all problems
npm run test:manual summary

# Show statistics
npm run test:manual stats

# List problems by type
npm run test:manual list linear
npm run test:manual list quadratic
npm run test:manual list word_problem
npm run test:manual list fractions
npm run test:manual list geometry

# List problems by difficulty
npm run test:manual difficulty easy
npm run test:manual difficulty medium
npm run test:manual difficulty hard

# View detailed problem information
npm run test:manual view linear-001
npm run test:manual view quadratic-003

# Get a random problem
npm run test:manual random

# Show help
npm run test:manual help
```

### Programmatic Usage

Import in TypeScript/JavaScript code:

```typescript
// Import all problems
import { allProblems } from './tests/fixtures';

// Import by type
import { linearEquations } from './tests/fixtures/linear-equations';
import { quadraticEquations } from './tests/fixtures/quadratic-equations';
import { wordProblems } from './tests/fixtures/word-problems';
import { fractions } from './tests/fixtures/fractions';
import { geometry } from './tests/fixtures/geometry';

// Use helper functions
import {
  getProblemsByType,
  getProblemsByDifficulty,
  getProblemById,
  getRandomProblem,
  getDatasetStats,
} from './tests/fixtures';

// Get specific problem
const problem = getProblemById('linear-001');

// Get all easy problems
const easyProblems = getProblemsByDifficulty('easy');

// Get random linear equation
const randomLinear = getRandomProblemByType('linear');

// Get statistics
const stats = getDatasetStats();
console.log(`Total problems: ${stats.total}`);
```

## 📝 Example Problem

```typescript
{
  id: 'linear-001',
  type: 'linear',
  difficulty: 'easy',
  problem: {
    text: 'Solve for x: 2x + 5 = 13',
    latex: '2x + 5 = 13'
  },
  solution: {
    answer: 'x = 4',
    steps: [
      'Subtract 5 from both sides: 2x = 8',
      'Divide both sides by 2: x = 4'
    ]
  },
  studentResponses: {
    correct: ['4', 'x = 4', 'x=4', 'x equals 4'],
    incorrect: ['8', 'x = 8', '18', 'x = 18', 'x = 2'],
    partial: ['2x = 8', 'I subtracted 5', 'I need to divide by 2']
  },
  socraticFlow: {
    initialQuestions: [
      'What are we trying to find in this equation?',
      'What\'s the first step you would take to isolate x?',
      'How can we get x by itself on one side?'
    ],
    hints: {
      level1: [
        'What operation is being done to x? What\'s the opposite operation?',
        'What would you do to both sides to remove the +5?'
      ],
      level2: [
        'Try subtracting 5 from both sides first.',
        'After subtracting 5, what equation do you get?'
      ],
      level3: [
        'Subtract 5 from both sides to get 2x = 8.',
        'Now divide both sides by 2 to solve for x.'
      ]
    }
  },
  edgeCases: {
    notes: 'Basic linear equation - good starting point'
  }
}
```

## 🎨 LaTeX Formatting

All LaTeX is **KaTeX-compatible** without delimiters:

- **Fractions**: `\frac{1}{2}` not `1/2`
- **Superscripts**: `x^2` not `x²`
- **Square roots**: `\sqrt{16}`
- **Operators**: `\times`, `\div`
- **No delimiters**: Don't include `$` or `$$`

The frontend will add delimiters during rendering in Phase 4.

## 🧪 Testing Use Cases

### Phase 4.8: Manual End-to-End Testing

1. Start emulators: `firebase emulators:start`
2. View test problems: `npm run test:manual list linear`
3. Copy a problem text
4. Paste into chat UI
5. Verify:
   - Socratic approach (no direct answers)
   - Hint escalation works
   - Validation is accurate
   - LaTeX renders correctly

### Future: Automated Unit Tests

When you add Jest or Mocha:

```typescript
import { getProblemById } from './fixtures';
import { validateAnswer } from '../validation';

describe('Linear Equations', () => {
  it('should validate correct answers for linear-001', () => {
    const problem = getProblemById('linear-001');

    problem.studentResponses.correct.forEach(answer => {
      expect(validateAnswer(answer, problem.solution.answer)).toBe(true);
    });
  });
});
```

## 📁 File Structure

```
functions/tests/
├── README.md                    # This file
├── manual-test.ts               # CLI tool for viewing problems
├── fixtures/
│   ├── index.ts                 # Main exports and helper functions
│   ├── types.ts                 # TypeScript type definitions
│   ├── linear-equations.ts      # 6 linear equation problems
│   ├── quadratic-equations.ts   # 6 quadratic problems
│   ├── word-problems.ts         # 6 word problems
│   ├── fractions.ts             # 6 fraction problems
│   └── geometry.ts              # 7 geometry problems
```

## 🎯 Coverage

### Linear Equations
- Basic one-step equations
- Two-step equations
- Variables on both sides
- Negative coefficients
- Equations with fractions

### Quadratic Equations
- Factoring (simple, trinomial)
- Quadratic formula
- Completing the square
- Perfect square trinomials
- GCF factoring first

### Word Problems
- Basic addition/subtraction
- Translation to equations
- Consecutive integers
- Age problems
- Money/shopping problems

### Fractions
- Addition (same/different denominators)
- Subtraction
- Multiplication
- Division
- Complex expressions with order of operations

### Geometry
- Rectangle area and perimeter
- Circle area
- Triangle area
- Pythagorean theorem
- Angle relationships
- Composite shapes

## 🚀 Next Steps

1. **Phase 3**: Use dataset for validation testing
2. **Phase 4.8**: Manual end-to-end testing
3. **Post-MVP**: Add automated tests with Jest
4. **Future**: Expand dataset with more problem types

## 📚 References

- **Phase 2.9**: Create Test Problem Dataset (this task)
- **Phase 4.8**: Comprehensive Testing with 5 Problem Types
- **KaTeX Documentation**: https://katex.org/
