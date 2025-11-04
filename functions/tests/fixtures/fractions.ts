/**
 * Fractions Test Dataset
 * Test problems involving fraction operations
 */

import type { TestProblem } from './types';

export const fractions: TestProblem[] = [
  {
    id: 'fraction-001',
    type: 'fractions',
    difficulty: 'easy',
    problem: {
      text: 'Add: 1/4 + 1/4',
      latex: '\\frac{1}{4} + \\frac{1}{4}',
    },
    solution: {
      answer: '1/2',
      steps: [
        'Same denominator, add numerators',
        '1 + 1 = 2',
        'Result: 2/4',
        'Simplify: 1/2',
      ],
    },
    studentResponses: {
      correct: ['1/2', '2/4', '0.5', '\\frac{1}{2}'],
      incorrect: ['2/8', '1/8', '2', '1/4'],
      partial: ['2/4', 'I added the tops'],
    },
    socraticFlow: {
      initialQuestions: [
        'What do you notice about the denominators?',
        'When fractions have the same denominator, how do we add them?',
      ],
      hints: {
        level1: [
          'Look at the bottom numbers (denominators). Are they the same?',
          'When denominators are the same, we only add the top numbers.',
        ],
        level2: [
          'Add the numerators: 1 + 1 = 2',
          'Keep the denominator: 4',
          'Do you get 2/4? Can this be simplified?',
        ],
        level3: [
          '1/4 + 1/4 = 2/4',
          'Simplify by dividing top and bottom by 2',
          'Result: 1/2',
        ],
      },
    },
  },

  {
    id: 'fraction-002',
    type: 'fractions',
    difficulty: 'easy',
    problem: {
      text: 'Subtract: 3/5 - 1/5',
      latex: '\\frac{3}{5} - \\frac{1}{5}',
    },
    solution: {
      answer: '2/5',
      steps: [
        'Same denominator, subtract numerators',
        '3 - 1 = 2',
        'Result: 2/5',
      ],
    },
    studentResponses: {
      correct: ['2/5', '0.4', '\\frac{2}{5}'],
      incorrect: ['2/0', '4/5', '1/5', '3/5'],
      partial: ['3 - 1 = 2', 'I subtracted'],
    },
    socraticFlow: {
      initialQuestions: [
        'Do these fractions have the same denominator?',
        'How do we subtract fractions with the same denominator?',
      ],
      hints: {
        level1: [
          'The denominators are both 5.',
          'Just subtract the numerators.',
        ],
        level2: [
          'Subtract: 3 - 1 = 2',
          'Keep the denominator: 5',
        ],
        level3: [
          'Numerators: 3 - 1 = 2',
          'Denominator stays 5',
          'Answer: 2/5',
        ],
      },
    },
  },

  {
    id: 'fraction-003',
    type: 'fractions',
    difficulty: 'medium',
    problem: {
      text: 'Add: 1/2 + 1/3',
      latex: '\\frac{1}{2} + \\frac{1}{3}',
    },
    solution: {
      answer: '5/6',
      steps: [
        'Find common denominator: LCM(2, 3) = 6',
        'Convert: 1/2 = 3/6',
        'Convert: 1/3 = 2/6',
        'Add: 3/6 + 2/6 = 5/6',
      ],
    },
    studentResponses: {
      correct: ['5/6', '\\frac{5}{6}', '0.833...'],
      incorrect: ['2/5', '1/5', '2/6', '1/6'],
      partial: ['3/6 + 2/6', 'I need a common denominator', 'LCD is 6'],
    },
    socraticFlow: {
      initialQuestions: [
        'Are the denominators the same?',
        'What should we do when denominators are different?',
        'What is the least common denominator of 2 and 3?',
      ],
      hints: {
        level1: [
          'We need a common denominator first.',
          'What number can both 2 and 3 divide into?',
        ],
        level2: [
          'The LCD is 6.',
          'Convert 1/2 to sixths: 1/2 = ?/6',
          'Convert 1/3 to sixths: 1/3 = ?/6',
        ],
        level3: [
          '1/2 = 3/6 (multiply top and bottom by 3)',
          '1/3 = 2/6 (multiply top and bottom by 2)',
          'Add: 3/6 + 2/6 = 5/6',
        ],
      },
    },
    edgeCases: {
      notes: 'Classic fraction addition with different denominators',
    },
  },

  {
    id: 'fraction-004',
    type: 'fractions',
    difficulty: 'medium',
    problem: {
      text: 'Multiply: 2/3 × 3/4',
      latex: '\\frac{2}{3} \\times \\frac{3}{4}',
    },
    solution: {
      answer: '1/2',
      steps: [
        'Multiply numerators: 2 × 3 = 6',
        'Multiply denominators: 3 × 4 = 12',
        'Result: 6/12',
        'Simplify: 1/2',
      ],
    },
    studentResponses: {
      correct: ['1/2', '6/12', '0.5', '\\frac{1}{2}'],
      incorrect: ['2/4', '5/7', '6/7'],
      partial: ['6/12', '2 × 3 = 6', 'multiply across'],
    },
    socraticFlow: {
      initialQuestions: [
        'How do we multiply fractions?',
        'Do we need a common denominator for multiplication?',
      ],
      hints: {
        level1: [
          'For multiplication, we multiply straight across.',
          'Numerator × numerator, denominator × denominator.',
        ],
        level2: [
          'Top: 2 × 3 = 6',
          'Bottom: 3 × 4 = 12',
          'You get 6/12. Can this be simplified?',
        ],
        level3: [
          'Multiply: (2 × 3)/(3 × 4) = 6/12',
          'Divide top and bottom by 6',
          'Simplified: 1/2',
        ],
      },
    },
  },

  {
    id: 'fraction-005',
    type: 'fractions',
    difficulty: 'medium',
    problem: {
      text: 'Divide: 2/3 ÷ 1/4',
      latex: '\\frac{2}{3} \\div \\frac{1}{4}',
    },
    solution: {
      answer: '8/3 or 2 2/3',
      steps: [
        'Flip the second fraction: 1/4 becomes 4/1',
        'Change division to multiplication: 2/3 × 4/1',
        'Multiply: (2 × 4)/(3 × 1) = 8/3',
        'Or as mixed number: 2 2/3',
      ],
    },
    studentResponses: {
      correct: ['8/3', '2 2/3', '2.666...', '\\frac{8}{3}'],
      incorrect: ['2/12', '1/6', '3/8'],
      partial: ['2/3 × 4/1', 'flip and multiply', 'reciprocal'],
    },
    socraticFlow: {
      initialQuestions: [
        'How do we divide fractions?',
        'What do we do with the second fraction?',
        'What is the reciprocal of 1/4?',
      ],
      hints: {
        level1: [
          'Remember: to divide fractions, we multiply by the reciprocal.',
          'What is the reciprocal of 1/4?',
        ],
        level2: [
          'Flip 1/4 to get 4/1',
          'Change ÷ to ×',
          'Now multiply: 2/3 × 4/1',
        ],
        level3: [
          'Rewrite as: 2/3 × 4/1',
          'Multiply: (2 × 4)/(3 × 1) = 8/3',
          'As a mixed number: 2 2/3',
        ],
      },
    },
    edgeCases: {
      notes: 'Tests "keep, change, flip" rule for division',
    },
  },

  {
    id: 'fraction-006',
    type: 'fractions',
    difficulty: 'hard',
    problem: {
      text: 'Simplify: (1/2 + 1/3) × 2/5',
      latex: '\\left(\\frac{1}{2} + \\frac{1}{3}\\right) \\times \\frac{2}{5}',
    },
    solution: {
      answer: '1/3',
      steps: [
        'Work inside parentheses first',
        'Find common denominator for 1/2 + 1/3: LCD = 6',
        '1/2 + 1/3 = 3/6 + 2/6 = 5/6',
        'Multiply: 5/6 × 2/5',
        '(5 × 2)/(6 × 5) = 10/30',
        'Simplify: 1/3',
      ],
    },
    studentResponses: {
      correct: ['1/3', '10/30', '\\frac{1}{3}'],
      incorrect: ['5/6', '2/5', '7/8', '10/15'],
      partial: ['5/6 × 2/5', '1/2 + 1/3 = 5/6', '10/30'],
    },
    socraticFlow: {
      initialQuestions: [
        'What operation should we do first?',
        'How do we handle the parentheses?',
        'After adding the fractions in parentheses, what do we do?',
      ],
      hints: {
        level1: [
          'Order of operations: parentheses first.',
          'Add 1/2 + 1/3 first. What\'s the LCD?',
        ],
        level2: [
          '1/2 + 1/3 = 3/6 + 2/6 = 5/6',
          'Now multiply 5/6 × 2/5',
          'What do you get?',
        ],
        level3: [
          'Add: 1/2 + 1/3 = 5/6',
          'Multiply: 5/6 × 2/5 = 10/30',
          'Simplify: 10/30 = 1/3',
        ],
      },
    },
    edgeCases: {
      misconception: 'Order of operations with fractions',
      notes: 'Tests combining multiple fraction operations',
    },
  },
];
