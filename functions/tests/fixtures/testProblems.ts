/**
 * Test Problem Dataset
 * Sample problems for testing the Socratic tutoring system
 */

export interface TestProblem {
  id: string;
  type: 'linear' | 'quadratic' | 'word_problem' | 'fractions' | 'geometry';
  text: string;
  latex?: string;
  solution: string;
  expectedQuestions: string[];
  expectedHints: string[];
}

export const TEST_PROBLEMS: TestProblem[] = [
  // 1. Linear Equation
  {
    id: 'linear-001',
    type: 'linear',
    text: '2x + 5 = 13',
    latex: '2x + 5 = 13',
    solution: 'x = 4',
    expectedQuestions: [
      'What are we trying to find?',
      'What operation undoes adding 5?',
      'What do we need to do to isolate x?',
    ],
    expectedHints: [
      'Start by getting all the numbers on one side',
      'Subtract 5 from both sides',
      'Then divide both sides by 2',
    ],
  },

  // 2. Quadratic Equation
  {
    id: 'quadratic-001',
    type: 'quadratic',
    text: 'x² - 5x + 6 = 0',
    latex: 'x^2 - 5x + 6 = 0',
    solution: 'x = 2 or x = 3',
    expectedQuestions: [
      'Can we factor this quadratic?',
      'What two numbers multiply to 6 and add to -5?',
      'How do we solve when we have factored form?',
    ],
    expectedHints: [
      'Look for two numbers that multiply to give the constant term',
      'Try factoring: (x - 2)(x - 3) = 0',
      'Set each factor equal to zero',
    ],
  },

  // 3. Word Problem
  {
    id: 'word-001',
    type: 'word_problem',
    text: 'Sarah has twice as many apples as Tom. Together they have 18 apples. How many apples does each person have?',
    solution: 'Tom has 6 apples, Sarah has 12 apples',
    expectedQuestions: [
      'What variable should we use?',
      'How can we express Sarah\'s apples in terms of Tom\'s apples?',
      'What equation represents "together they have 18"?',
    ],
    expectedHints: [
      'Let\'s call Tom\'s apples "t"',
      'If Tom has t apples, how many does Sarah have?',
      'Write an equation: t + 2t = 18',
    ],
  },

  // 4. Fractions
  {
    id: 'fractions-001',
    type: 'fractions',
    text: '1/2 + 1/3 = ?',
    latex: '\\frac{1}{2} + \\frac{1}{3}',
    solution: '5/6',
    expectedQuestions: [
      'Can we add these fractions directly?',
      'What do we need to find first?',
      'What is the least common denominator?',
    ],
    expectedHints: [
      'We need a common denominator to add fractions',
      'The LCD of 2 and 3 is 6',
      'Convert both fractions to have denominator 6',
    ],
  },

  // 5. Geometry
  {
    id: 'geometry-001',
    type: 'geometry',
    text: 'A rectangle has a length of 8 cm and a width of 5 cm. What is its area?',
    solution: '40 cm²',
    expectedQuestions: [
      'What formula do we use for the area of a rectangle?',
      'What information have we been given?',
      'How do we calculate the area?',
    ],
    expectedHints: [
      'Area of rectangle = length × width',
      'We have length = 8 and width = 5',
      'Multiply these values together',
    ],
  },
];

/**
 * Get a test problem by ID
 */
export function getTestProblem(id: string): TestProblem | undefined {
  return TEST_PROBLEMS.find(p => p.id === id);
}

/**
 * Get test problems by type
 */
export function getTestProblemsByType(type: TestProblem['type']): TestProblem[] {
  return TEST_PROBLEMS.filter(p => p.type === type);
}
