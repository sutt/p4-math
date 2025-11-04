/**
 * Linear Equations Test Dataset
 * Test problems for linear equations (ax + b = c)
 */

import type { TestProblem } from './types';

export const linearEquations: TestProblem[] = [
  {
    id: 'linear-001',
    type: 'linear',
    difficulty: 'easy',
    problem: {
      text: 'Solve for x: 2x + 5 = 13',
      latex: '2x + 5 = 13',
    },
    solution: {
      answer: 'x = 4',
      steps: [
        'Subtract 5 from both sides: 2x = 8',
        'Divide both sides by 2: x = 4',
      ],
    },
    studentResponses: {
      correct: ['4', 'x = 4', 'x=4', 'x equals 4'],
      incorrect: ['8', 'x = 8', '18', 'x = 18', 'x = 2'],
      partial: ['2x = 8', 'I subtracted 5', 'I need to divide by 2'],
    },
    socraticFlow: {
      initialQuestions: [
        'What are we trying to find in this equation?',
        'What\'s the first step you would take to isolate x?',
        'How can we get x by itself on one side?',
      ],
      hints: {
        level1: [
          'What operation is being done to x? What\'s the opposite operation?',
          'What would you do to both sides to remove the +5?',
        ],
        level2: [
          'Try subtracting 5 from both sides first.',
          'After subtracting 5, what equation do you get?',
        ],
        level3: [
          'Subtract 5 from both sides to get 2x = 8.',
          'Now divide both sides by 2 to solve for x.',
        ],
      },
    },
    edgeCases: {
      notes: 'Basic linear equation - good starting point',
    },
  },

  {
    id: 'linear-002',
    type: 'linear',
    difficulty: 'easy',
    problem: {
      text: 'Solve for x: x - 7 = 12',
      latex: 'x - 7 = 12',
    },
    solution: {
      answer: 'x = 19',
      steps: [
        'Add 7 to both sides: x = 19',
      ],
    },
    studentResponses: {
      correct: ['19', 'x = 19', 'x=19'],
      incorrect: ['5', 'x = 5', '-5', 'x = -5'],
      partial: ['I need to add 7', 'x = 12 + 7'],
    },
    socraticFlow: {
      initialQuestions: [
        'What operation is being performed on x?',
        'How do we undo subtraction?',
      ],
      hints: {
        level1: [
          'What\'s the opposite of subtracting 7?',
          'What happens if we add 7 to both sides?',
        ],
        level2: [
          'Try adding 7 to both sides of the equation.',
        ],
        level3: [
          'Add 7 to both sides: x = 12 + 7',
        ],
      },
    },
  },

  {
    id: 'linear-003',
    type: 'linear',
    difficulty: 'medium',
    problem: {
      text: 'Solve for x: 3x - 8 = 19',
      latex: '3x - 8 = 19',
    },
    solution: {
      answer: 'x = 9',
      steps: [
        'Add 8 to both sides: 3x = 27',
        'Divide both sides by 3: x = 9',
      ],
    },
    studentResponses: {
      correct: ['9', 'x = 9', 'x=9'],
      incorrect: ['27', 'x = 27', '11', 'x = 11'],
      partial: ['3x = 27', 'I added 8'],
    },
    socraticFlow: {
      initialQuestions: [
        'What operations are being performed on x?',
        'Which operation should we undo first?',
      ],
      hints: {
        level1: [
          'What would you do first to start isolating x?',
          'Should we deal with the -8 or the ×3 first?',
        ],
        level2: [
          'Start by adding 8 to both sides.',
          'Once you have 3x = something, what\'s next?',
        ],
        level3: [
          'Add 8 to both sides to get 3x = 27.',
          'Then divide both sides by 3.',
        ],
      },
    },
  },

  {
    id: 'linear-004',
    type: 'linear',
    difficulty: 'medium',
    problem: {
      text: 'Solve for x: -2x + 6 = 14',
      latex: '-2x + 6 = 14',
    },
    solution: {
      answer: 'x = -4',
      steps: [
        'Subtract 6 from both sides: -2x = 8',
        'Divide both sides by -2: x = -4',
      ],
    },
    studentResponses: {
      correct: ['-4', 'x = -4', 'x=-4', 'negative 4'],
      incorrect: ['4', 'x = 4', '-8', 'x = -8'],
      partial: ['-2x = 8', 'I subtracted 6'],
    },
    socraticFlow: {
      initialQuestions: [
        'What\'s different about this equation compared to simpler ones?',
        'How do we handle the negative coefficient?',
      ],
      hints: {
        level1: [
          'What should we do first to isolate the x term?',
          'After subtracting 6, what do you get?',
        ],
        level2: [
          'Subtract 6 from both sides to get -2x = 8.',
          'When you divide by a negative number, what happens to the sign?',
        ],
        level3: [
          'Subtract 6 from both sides: -2x = 8',
          'Divide both sides by -2: x = -4',
        ],
      },
    },
    edgeCases: {
      misconception: 'Sign errors when dividing by negative numbers',
      notes: 'Tests handling of negative coefficients',
    },
  },

  {
    id: 'linear-005',
    type: 'linear',
    difficulty: 'medium',
    problem: {
      text: 'Solve for x: 5x + 3 = 2x + 15',
      latex: '5x + 3 = 2x + 15',
    },
    solution: {
      answer: 'x = 4',
      steps: [
        'Subtract 2x from both sides: 3x + 3 = 15',
        'Subtract 3 from both sides: 3x = 12',
        'Divide both sides by 3: x = 4',
      ],
    },
    studentResponses: {
      correct: ['4', 'x = 4', 'x=4'],
      incorrect: ['12', 'x = 12', '18', 'x = 3'],
      partial: ['3x + 3 = 15', '3x = 12', 'I moved the x terms'],
    },
    socraticFlow: {
      initialQuestions: [
        'What\'s different about this equation? Where do you see x?',
        'How can we get all the x terms on one side?',
      ],
      hints: {
        level1: [
          'What happens if we subtract 2x from both sides?',
          'Which side should we collect all the x terms on?',
        ],
        level2: [
          'Subtract 2x from both sides to get 3x + 3 = 15.',
          'Now it looks like the equations we\'ve seen before. What\'s next?',
        ],
        level3: [
          'Subtract 2x from both sides: 3x + 3 = 15',
          'Subtract 3: 3x = 12',
          'Divide by 3: x = 4',
        ],
      },
    },
    edgeCases: {
      multipleApproaches: true,
      notes: 'Variables on both sides - tests understanding of combining like terms',
    },
  },

  {
    id: 'linear-006',
    type: 'linear',
    difficulty: 'hard',
    problem: {
      text: 'Solve for x: (x + 3)/2 = 5',
      latex: '\\frac{x + 3}{2} = 5',
    },
    solution: {
      answer: 'x = 7',
      steps: [
        'Multiply both sides by 2: x + 3 = 10',
        'Subtract 3 from both sides: x = 7',
      ],
    },
    studentResponses: {
      correct: ['7', 'x = 7', 'x=7'],
      incorrect: ['10', 'x = 10', '2', 'x = 2', '8', 'x = 8'],
      partial: ['x + 3 = 10', 'I multiplied by 2', 'x = 10 - 3'],
    },
    socraticFlow: {
      initialQuestions: [
        'What operation is being done to (x + 3)?',
        'How can we eliminate the fraction?',
      ],
      hints: {
        level1: [
          'What\'s the opposite operation of dividing by 2?',
          'What happens if we multiply both sides by 2?',
        ],
        level2: [
          'Multiply both sides by 2 to eliminate the fraction.',
          'After multiplying by 2, what equation do you have?',
        ],
        level3: [
          'Multiply both sides by 2 to get x + 3 = 10.',
          'Then subtract 3 from both sides.',
        ],
      },
    },
    edgeCases: {
      notes: 'Tests understanding of fractions in equations',
    },
  },
];
