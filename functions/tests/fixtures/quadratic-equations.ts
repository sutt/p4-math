/**
 * Quadratic Equations Test Dataset
 * Test problems for quadratic equations (ax² + bx + c = 0)
 */

import type { TestProblem } from './types';

export const quadraticEquations: TestProblem[] = [
  {
    id: 'quadratic-001',
    type: 'quadratic',
    difficulty: 'easy',
    problem: {
      text: 'Solve by factoring: x² - 5x + 6 = 0',
      latex: 'x^2 - 5x + 6 = 0',
    },
    solution: {
      answer: 'x = 2 or x = 3',
      steps: [
        'Factor the quadratic: (x - 2)(x - 3) = 0',
        'Set each factor to zero: x - 2 = 0 or x - 3 = 0',
        'Solve: x = 2 or x = 3',
      ],
    },
    studentResponses: {
      correct: ['x = 2 or x = 3', 'x = 3 or x = 2', '2, 3', '3, 2', 'x=2, x=3'],
      incorrect: ['x = 5', 'x = 6', 'x = -2 or x = -3'],
      partial: ['(x - 2)(x - 3) = 0', 'I factored it', 'x - 2 = 0'],
    },
    socraticFlow: {
      initialQuestions: [
        'What method can we use to solve this quadratic equation?',
        'Can you factor this expression?',
        'What two numbers multiply to 6 and add to -5?',
      ],
      hints: {
        level1: [
          'Think about two numbers that multiply to give 6.',
          'Those same two numbers should add to give -5.',
        ],
        level2: [
          'The factors are (x - 2) and (x - 3).',
          'What happens when you set each factor equal to zero?',
        ],
        level3: [
          'Factor as (x - 2)(x - 3) = 0',
          'Set each factor to zero: x - 2 = 0 and x - 3 = 0',
          'This gives x = 2 and x = 3',
        ],
      },
    },
  },

  {
    id: 'quadratic-002',
    type: 'quadratic',
    difficulty: 'easy',
    problem: {
      text: 'Solve by factoring: x² + 7x + 12 = 0',
      latex: 'x^2 + 7x + 12 = 0',
    },
    solution: {
      answer: 'x = -3 or x = -4',
      steps: [
        'Factor: (x + 3)(x + 4) = 0',
        'Set each factor to zero: x + 3 = 0 or x + 4 = 0',
        'Solve: x = -3 or x = -4',
      ],
    },
    studentResponses: {
      correct: ['x = -3 or x = -4', 'x = -4 or x = -3', '-3, -4', '-4, -3'],
      incorrect: ['x = 3 or x = 4', 'x = 7', 'x = 12'],
      partial: ['(x + 3)(x + 4) = 0', 'x + 3 = 0'],
    },
    socraticFlow: {
      initialQuestions: [
        'What two numbers multiply to 12 and add to 7?',
        'How do we write this in factored form?',
      ],
      hints: {
        level1: [
          'Think of factor pairs of 12: 1×12, 2×6, 3×4',
          'Which pair adds up to 7?',
        ],
        level2: [
          '3 and 4 multiply to 12 and add to 7.',
          'So the factors are (x + 3)(x + 4).',
        ],
        level3: [
          'Factor as (x + 3)(x + 4) = 0',
          'Solve x + 3 = 0 to get x = -3',
          'Solve x + 4 = 0 to get x = -4',
        ],
      },
    },
    edgeCases: {
      misconception: 'Sign errors - forgetting that x + 3 = 0 gives x = -3, not x = 3',
    },
  },

  {
    id: 'quadratic-003',
    type: 'quadratic',
    difficulty: 'medium',
    problem: {
      text: 'Solve using the quadratic formula: x² - 4x + 1 = 0',
      latex: 'x^2 - 4x + 1 = 0',
    },
    solution: {
      answer: 'x = 2 ± √3',
      steps: [
        'Identify a = 1, b = -4, c = 1',
        'Use quadratic formula: x = (-b ± √(b² - 4ac)) / (2a)',
        'x = (4 ± √(16 - 4)) / 2',
        'x = (4 ± √12) / 2',
        'x = (4 ± 2√3) / 2',
        'x = 2 ± √3',
      ],
    },
    studentResponses: {
      correct: ['x = 2 + √3 or x = 2 - √3', '2 ± √3', 'x = 2 ± √3'],
      incorrect: ['x = 2', 'x = 4', 'x = 1', 'x = 3.73 or x = 0.27'],
      partial: ['√(16 - 4) = √12', '(4 ± √12) / 2', 'a = 1, b = -4, c = 1'],
    },
    socraticFlow: {
      initialQuestions: [
        'Can this quadratic be factored easily?',
        'What other method can we use when factoring is difficult?',
        'What are the values of a, b, and c in this equation?',
      ],
      hints: {
        level1: [
          'Try using the quadratic formula.',
          'What is b² - 4ac in this case?',
        ],
        level2: [
          'Plug into the formula: x = (4 ± √(16 - 4)) / 2',
          'Simplify √12. Can you break it down?',
        ],
        level3: [
          'x = (4 ± √12) / 2',
          '√12 = √(4 × 3) = 2√3',
          'So x = (4 ± 2√3) / 2 = 2 ± √3',
        ],
      },
    },
    edgeCases: {
      notes: 'Tests quadratic formula and simplifying radicals',
    },
  },

  {
    id: 'quadratic-004',
    type: 'quadratic',
    difficulty: 'medium',
    problem: {
      text: 'Solve by completing the square: x² + 6x + 5 = 0',
      latex: 'x^2 + 6x + 5 = 0',
    },
    solution: {
      answer: 'x = -1 or x = -5',
      steps: [
        'Move constant to right side: x² + 6x = -5',
        'Complete the square: add (6/2)² = 9 to both sides',
        'x² + 6x + 9 = 4',
        '(x + 3)² = 4',
        'Take square root: x + 3 = ±2',
        'x = -3 ± 2, so x = -1 or x = -5',
      ],
    },
    studentResponses: {
      correct: ['x = -1 or x = -5', 'x = -5 or x = -1', '-1, -5'],
      incorrect: ['x = 1 or x = 5', 'x = -3', 'x = 2'],
      partial: ['(x + 3)² = 4', 'x + 3 = 2', 'I need to add 9'],
    },
    socraticFlow: {
      initialQuestions: [
        'What method should we use to solve this?',
        'Can you complete the square?',
        'What number should we add to both sides?',
      ],
      hints: {
        level1: [
          'Take half of the coefficient of x, then square it.',
          'What is (6/2)²?',
        ],
        level2: [
          'Add 9 to both sides to get x² + 6x + 9 = 4',
          'The left side is now a perfect square. What is it?',
        ],
        level3: [
          '(x + 3)² = 4',
          'Take the square root of both sides: x + 3 = ±2',
          'So x = -3 + 2 = -1 or x = -3 - 2 = -5',
        ],
      },
    },
    edgeCases: {
      multipleApproaches: true,
      notes: 'Tests completing the square method',
    },
  },

  {
    id: 'quadratic-005',
    type: 'quadratic',
    difficulty: 'hard',
    problem: {
      text: 'Solve: 2x² - 8x - 10 = 0',
      latex: '2x^2 - 8x - 10 = 0',
    },
    solution: {
      answer: 'x = 5 or x = -1',
      steps: [
        'Factor out GCF: 2(x² - 4x - 5) = 0',
        'Divide by 2: x² - 4x - 5 = 0',
        'Factor: (x - 5)(x + 1) = 0',
        'Solve: x = 5 or x = -1',
      ],
    },
    studentResponses: {
      correct: ['x = 5 or x = -1', 'x = -1 or x = 5', '5, -1', '-1, 5'],
      incorrect: ['x = 4', 'x = 10', 'x = -5'],
      partial: ['2(x² - 4x - 5) = 0', '(x - 5)(x + 1) = 0', 'x² - 4x - 5 = 0'],
    },
    socraticFlow: {
      initialQuestions: [
        'What do you notice about all the coefficients?',
        'Can we simplify this equation first?',
        'What\'s the GCF of 2, -8, and -10?',
      ],
      hints: {
        level1: [
          'All coefficients are even. What can we factor out?',
          'After factoring out 2, what equation do you get?',
        ],
        level2: [
          'Factor out 2: 2(x² - 4x - 5) = 0',
          'Now solve x² - 4x - 5 = 0',
          'What two numbers multiply to -5 and add to -4?',
        ],
        level3: [
          'Factor: 2(x - 5)(x + 1) = 0',
          'Set each factor with x to zero',
          'x = 5 or x = -1',
        ],
      },
    },
    edgeCases: {
      notes: 'Tests factoring out GCF before solving',
    },
  },

  {
    id: 'quadratic-006',
    type: 'quadratic',
    difficulty: 'hard',
    problem: {
      text: 'Solve: x² + 4x + 4 = 0',
      latex: 'x^2 + 4x + 4 = 0',
    },
    solution: {
      answer: 'x = -2 (double root)',
      steps: [
        'Recognize perfect square: (x + 2)² = 0',
        'Take square root: x + 2 = 0',
        'Solve: x = -2',
      ],
    },
    studentResponses: {
      correct: ['x = -2', '-2', 'x = -2 (double root)', 'x = -2, -2'],
      incorrect: ['x = 2', 'x = 4', 'x = -4', 'no solution'],
      partial: ['(x + 2)² = 0', '(x + 2)(x + 2) = 0'],
    },
    socraticFlow: {
      initialQuestions: [
        'Do you notice anything special about this quadratic?',
        'Is this a perfect square trinomial?',
        'Can you write this as something squared?',
      ],
      hints: {
        level1: [
          'Look at the pattern: x², 4x, 4',
          'Is 4 a perfect square? What about 4x?',
        ],
        level2: [
          'This is (x + 2)²',
          'When (x + 2)² = 0, what is x + 2?',
        ],
        level3: [
          'Factor as (x + 2)² = 0',
          'This means x + 2 = 0',
          'So x = -2 (this is called a double root)',
        ],
      },
    },
    edgeCases: {
      notes: 'Tests recognition of perfect square trinomial and double roots',
    },
  },
];
