/**
 * Word Problems Test Dataset
 * Test problems requiring translation from words to equations
 */

import type { TestProblem } from './types';

export const wordProblems: TestProblem[] = [
  {
    id: 'word-001',
    type: 'word_problem',
    difficulty: 'easy',
    problem: {
      text: 'Sarah has 12 apples. She buys 7 more apples. How many apples does she have in total?',
      latex: '12 + 7 = ?',
    },
    solution: {
      answer: '19 apples',
      steps: [
        'Start with 12 apples',
        'Add 7 more apples',
        '12 + 7 = 19',
      ],
    },
    studentResponses: {
      correct: ['19', '19 apples', 'nineteen'],
      incorrect: ['5', '12', '7', '84'],
      partial: ['12 + 7', 'I need to add them'],
    },
    socraticFlow: {
      initialQuestions: [
        'What information are we given in the problem?',
        'What are we trying to find?',
        'What operation should we use when combining quantities?',
      ],
      hints: {
        level1: [
          'How many apples did Sarah start with?',
          'How many did she buy?',
          'When we combine amounts, what operation do we use?',
        ],
        level2: [
          'We start with 12 apples and add 7 more.',
          'Write an addition equation.',
        ],
        level3: [
          'Write: 12 + 7',
          'Calculate: 12 + 7 = 19',
          'Answer: 19 apples',
        ],
      },
    },
  },

  {
    id: 'word-002',
    type: 'word_problem',
    difficulty: 'easy',
    problem: {
      text: 'A number increased by 8 equals 23. What is the number?',
      latex: 'x + 8 = 23',
    },
    solution: {
      answer: '15',
      steps: [
        'Let x = the unknown number',
        'Translate: x + 8 = 23',
        'Subtract 8: x = 15',
      ],
    },
    studentResponses: {
      correct: ['15', 'x = 15', 'the number is 15'],
      incorrect: ['31', '8', '23'],
      partial: ['x + 8 = 23', 'I subtracted 8'],
    },
    socraticFlow: {
      initialQuestions: [
        'What does "increased by 8" mean mathematically?',
        'How can we write this as an equation?',
        'What variable should we use for the unknown number?',
      ],
      hints: {
        level1: [
          'Let\'s call the unknown number x.',
          'If x is increased by 8, how do we write that?',
        ],
        level2: [
          '"Increased by 8" means +8',
          'So we have x + 8 = 23',
          'Now how do we solve for x?',
        ],
        level3: [
          'Set up equation: x + 8 = 23',
          'Subtract 8 from both sides',
          'x = 15',
        ],
      },
    },
  },

  {
    id: 'word-003',
    type: 'word_problem',
    difficulty: 'medium',
    problem: {
      text: 'The sum of two consecutive integers is 47. What are the two integers?',
      latex: 'x + (x + 1) = 47',
    },
    solution: {
      answer: '23 and 24',
      steps: [
        'Let x = first integer',
        'Then x + 1 = second integer',
        'Equation: x + (x + 1) = 47',
        'Simplify: 2x + 1 = 47',
        'Solve: 2x = 46, so x = 23',
        'The integers are 23 and 24',
      ],
    },
    studentResponses: {
      correct: ['23 and 24', '24 and 23', 'x = 23, x + 1 = 24'],
      incorrect: ['47', '23', '24', '46 and 47'],
      partial: ['x + (x + 1) = 47', '2x + 1 = 47', 'x = 23'],
    },
    socraticFlow: {
      initialQuestions: [
        'What does "consecutive integers" mean?',
        'If the first integer is x, what is the next integer?',
        'How can we write their sum equals 47?',
      ],
      hints: {
        level1: [
          'Consecutive integers are numbers that follow each other, like 5, 6, 7.',
          'If one integer is x, what is the next one?',
        ],
        level2: [
          'If the first integer is x, the next is x + 1.',
          'Their sum is x + (x + 1) = 47',
          'Can you simplify this?',
        ],
        level3: [
          'Equation: x + (x + 1) = 47',
          'Combine like terms: 2x + 1 = 47',
          'Subtract 1: 2x = 46',
          'Divide by 2: x = 23',
          'So the integers are 23 and 24',
        ],
      },
    },
    edgeCases: {
      notes: 'Tests translation of consecutive integers concept',
    },
  },

  {
    id: 'word-004',
    type: 'word_problem',
    difficulty: 'medium',
    problem: {
      text: 'A rectangle has a length that is 3 meters more than twice its width. If the width is 5 meters, what is the length?',
      latex: 'L = 2w + 3',
    },
    solution: {
      answer: '13 meters',
      steps: [
        'Let w = width = 5 meters',
        'Length = 2w + 3',
        'Substitute: L = 2(5) + 3',
        'L = 10 + 3 = 13 meters',
      ],
    },
    studentResponses: {
      correct: ['13', '13 meters', 'L = 13'],
      incorrect: ['8', '10', '15', '5'],
      partial: ['2(5) + 3', '2w + 3', 'L = 10 + 3'],
    },
    socraticFlow: {
      initialQuestions: [
        'What information are we given?',
        'How is the length related to the width?',
        'Can you write this relationship as an equation?',
      ],
      hints: {
        level1: [
          'What does "twice the width" mean?',
          'What about "3 more than twice the width"?',
        ],
        level2: [
          'Twice the width is 2w or 2 × 5',
          'Three more than that is 2w + 3',
          'Now substitute w = 5',
        ],
        level3: [
          'L = 2w + 3',
          'L = 2(5) + 3',
          'L = 10 + 3 = 13 meters',
        ],
      },
    },
  },

  {
    id: 'word-005',
    type: 'word_problem',
    difficulty: 'medium',
    problem: {
      text: 'Tom is 3 years older than Jerry. The sum of their ages is 27. How old is Jerry?',
      latex: 'j + (j + 3) = 27',
    },
    solution: {
      answer: 'Jerry is 12 years old',
      steps: [
        'Let j = Jerry\'s age',
        'Tom\'s age = j + 3',
        'Sum: j + (j + 3) = 27',
        'Simplify: 2j + 3 = 27',
        'Solve: 2j = 24, j = 12',
      ],
    },
    studentResponses: {
      correct: ['12', '12 years old', 'Jerry is 12', 'j = 12'],
      incorrect: ['15', '27', '24', '3'],
      partial: ['j + (j + 3) = 27', '2j + 3 = 27', '2j = 24'],
    },
    socraticFlow: {
      initialQuestions: [
        'What should we use as our variable?',
        'How can we express Tom\'s age in terms of Jerry\'s age?',
        'What equation represents "the sum of their ages is 27"?',
      ],
      hints: {
        level1: [
          'Let j be Jerry\'s age.',
          'If Tom is 3 years older, what is Tom\'s age?',
        ],
        level2: [
          'Tom\'s age is j + 3',
          'Their sum is j + (j + 3) = 27',
          'Combine the j terms',
        ],
        level3: [
          '2j + 3 = 27',
          'Subtract 3: 2j = 24',
          'Divide by 2: j = 12',
          'Jerry is 12 years old',
        ],
      },
    },
  },

  {
    id: 'word-006',
    type: 'word_problem',
    difficulty: 'hard',
    problem: {
      text: 'A store sells notebooks for $3 each and pens for $2 each. If Maria bought 5 items and spent $12, how many notebooks did she buy?',
      latex: '3n + 2(5-n) = 12',
    },
    solution: {
      answer: '2 notebooks',
      steps: [
        'Let n = number of notebooks',
        'Then 5 - n = number of pens',
        'Cost equation: 3n + 2(5 - n) = 12',
        'Expand: 3n + 10 - 2n = 12',
        'Simplify: n + 10 = 12',
        'Solve: n = 2',
      ],
    },
    studentResponses: {
      correct: ['2', '2 notebooks', 'n = 2'],
      incorrect: ['3', '4', '5', '1'],
      partial: ['3n + 2(5-n) = 12', 'n + 10 = 12', '5 - n is the pens'],
    },
    socraticFlow: {
      initialQuestions: [
        'What are the two unknowns in this problem?',
        'How are the number of notebooks and pens related?',
        'How can we write an equation for the total cost?',
      ],
      hints: {
        level1: [
          'Let n be the number of notebooks.',
          'If she bought 5 items total, how many pens did she buy?',
          'How do we calculate the total cost?',
        ],
        level2: [
          'Pens = 5 - n',
          'Cost = 3(notebooks) + 2(pens)',
          'Write: 3n + 2(5 - n) = 12',
        ],
        level3: [
          '3n + 2(5 - n) = 12',
          'Distribute: 3n + 10 - 2n = 12',
          'Combine: n + 10 = 12',
          'Solve: n = 2 notebooks',
        ],
      },
    },
    edgeCases: {
      multipleApproaches: true,
      notes: 'Tests systems thinking and setting up equations with two variables',
    },
  },
];
