/**
 * Geometry Test Dataset
 * Test problems involving geometric shapes and formulas
 */

import type { TestProblem } from './types';

export const geometry: TestProblem[] = [
  {
    id: 'geometry-001',
    type: 'geometry',
    difficulty: 'easy',
    problem: {
      text: 'Find the perimeter of a rectangle with length 8 cm and width 5 cm.',
      latex: 'P = 2l + 2w = 2(8) + 2(5)',
    },
    solution: {
      answer: '26 cm',
      steps: [
        'Perimeter formula: P = 2l + 2w',
        'Substitute: P = 2(8) + 2(5)',
        'Calculate: P = 16 + 10',
        'P = 26 cm',
      ],
    },
    studentResponses: {
      correct: ['26', '26 cm', '26cm'],
      incorrect: ['13', '40', '80', '21'],
      partial: ['2(8) + 2(5)', '16 + 10', 'P = 2l + 2w'],
    },
    socraticFlow: {
      initialQuestions: [
        'What formula do we use for the perimeter of a rectangle?',
        'What are we given in this problem?',
        'How many sides does a rectangle have?',
      ],
      hints: {
        level1: [
          'Perimeter is the distance around the shape.',
          'A rectangle has 2 lengths and 2 widths.',
        ],
        level2: [
          'The formula is P = 2l + 2w',
          'Plug in l = 8 and w = 5',
        ],
        level3: [
          'P = 2(8) + 2(5)',
          'P = 16 + 10',
          'P = 26 cm',
        ],
      },
    },
  },

  {
    id: 'geometry-002',
    type: 'geometry',
    difficulty: 'easy',
    problem: {
      text: 'Find the area of a rectangle with length 6 meters and width 4 meters.',
      latex: 'A = l \\times w = 6 \\times 4',
    },
    solution: {
      answer: '24 square meters',
      steps: [
        'Area formula: A = l × w',
        'Substitute: A = 6 × 4',
        'A = 24 square meters',
      ],
    },
    studentResponses: {
      correct: ['24', '24 square meters', '24 m²', '24 sq m'],
      incorrect: ['10', '20', '12', '2'],
      partial: ['6 × 4', 'length times width'],
    },
    socraticFlow: {
      initialQuestions: [
        'What formula gives us the area of a rectangle?',
        'What does area measure?',
      ],
      hints: {
        level1: [
          'Area is the space inside the shape.',
          'For a rectangle, we multiply length by width.',
        ],
        level2: [
          'Formula: A = l × w',
          'Multiply 6 × 4',
        ],
        level3: [
          'A = 6 × 4 = 24',
          'Units are square meters',
        ],
      },
    },
  },

  {
    id: 'geometry-003',
    type: 'geometry',
    difficulty: 'medium',
    problem: {
      text: 'Find the area of a circle with radius 7 cm. Use π ≈ 3.14',
      latex: 'A = \\pi r^2 = \\pi (7)^2',
    },
    solution: {
      answer: '153.86 cm²',
      steps: [
        'Area formula: A = πr²',
        'Substitute: A = π(7)²',
        'Calculate: A = 3.14 × 49',
        'A = 153.86 cm²',
      ],
    },
    studentResponses: {
      correct: ['153.86', '153.86 cm²', '154', '49π'],
      incorrect: ['14', '49', '21.98', '43.96'],
      partial: ['π(7)²', '3.14 × 49', 'πr²'],
    },
    socraticFlow: {
      initialQuestions: [
        'What is the formula for the area of a circle?',
        'What is the radius?',
        'What operation do we do with the radius?',
      ],
      hints: {
        level1: [
          'The formula involves π and the radius.',
          'What do we square in the formula?',
        ],
        level2: [
          'Formula: A = πr²',
          'First, square the radius: 7² = ?',
          'Then multiply by π',
        ],
        level3: [
          'A = πr² = π(7)²',
          'A = 3.14 × 49',
          'A = 153.86 cm²',
        ],
      },
    },
  },

  {
    id: 'geometry-004',
    type: 'geometry',
    difficulty: 'medium',
    problem: {
      text: 'A right triangle has legs of length 3 and 4. Find the length of the hypotenuse.',
      latex: 'c^2 = a^2 + b^2 = 3^2 + 4^2',
    },
    solution: {
      answer: '5',
      steps: [
        'Pythagorean theorem: c² = a² + b²',
        'Substitute: c² = 3² + 4²',
        'Calculate: c² = 9 + 16 = 25',
        'Take square root: c = 5',
      ],
    },
    studentResponses: {
      correct: ['5', 'c = 5', '5 units'],
      incorrect: ['7', '12', '25', '√25'],
      partial: ['c² = 9 + 16', 'c² = 25', '3² + 4²'],
    },
    socraticFlow: {
      initialQuestions: [
        'What theorem do we use for right triangles?',
        'Which side is the hypotenuse?',
        'How do the legs and hypotenuse relate?',
      ],
      hints: {
        level1: [
          'The Pythagorean theorem relates the three sides.',
          'The formula is a² + b² = c²',
          'c is the hypotenuse (longest side)',
        ],
        level2: [
          'Plug in: c² = 3² + 4²',
          'What is 3² + 4²?',
          'Then take the square root',
        ],
        level3: [
          'c² = 3² + 4² = 9 + 16 = 25',
          '√25 = 5',
          'The hypotenuse is 5',
        ],
      },
    },
    edgeCases: {
      notes: 'Classic 3-4-5 Pythagorean triple',
    },
  },

  {
    id: 'geometry-005',
    type: 'geometry',
    difficulty: 'medium',
    problem: {
      text: 'The angles in a triangle are in the ratio 2:3:4. Find the measure of each angle.',
      latex: '2x + 3x + 4x = 180',
    },
    solution: {
      answer: '40°, 60°, and 80°',
      steps: [
        'Let the angles be 2x, 3x, and 4x',
        'Sum of angles in triangle: 2x + 3x + 4x = 180°',
        'Simplify: 9x = 180°',
        'Solve: x = 20°',
        'Angles: 2(20°) = 40°, 3(20°) = 60°, 4(20°) = 80°',
      ],
    },
    studentResponses: {
      correct: ['40°, 60°, 80°', '40, 60, 80', '2(20), 3(20), 4(20)'],
      incorrect: ['2°, 3°, 4°', '60°, 60°, 60°', '20°'],
      partial: ['9x = 180', 'x = 20', '2x + 3x + 4x = 180'],
    },
    socraticFlow: {
      initialQuestions: [
        'What do we know about the sum of angles in a triangle?',
        'How can we represent angles in ratio 2:3:4?',
        'What equation can we write?',
      ],
      hints: {
        level1: [
          'The sum of angles in any triangle is 180°',
          'If the ratio is 2:3:4, we can call them 2x, 3x, and 4x',
        ],
        level2: [
          'Write equation: 2x + 3x + 4x = 180',
          'Combine like terms',
          'Solve for x',
        ],
        level3: [
          '9x = 180, so x = 20',
          'First angle: 2(20) = 40°',
          'Second angle: 3(20) = 60°',
          'Third angle: 4(20) = 80°',
        ],
      },
    },
    edgeCases: {
      notes: 'Tests understanding of ratios and triangle angle sum',
    },
  },

  {
    id: 'geometry-006',
    type: 'geometry',
    difficulty: 'hard',
    problem: {
      text: 'Find the area of a triangle with base 10 cm and height 6 cm.',
      latex: 'A = \\frac{1}{2}bh = \\frac{1}{2}(10)(6)',
    },
    solution: {
      answer: '30 cm²',
      steps: [
        'Area formula for triangle: A = (1/2)bh',
        'Substitute: A = (1/2)(10)(6)',
        'Calculate: A = (1/2)(60)',
        'A = 30 cm²',
      ],
    },
    studentResponses: {
      correct: ['30', '30 cm²', '30 square cm'],
      incorrect: ['60', '16', '15', '3'],
      partial: ['(1/2)(10)(6)', '60/2', 'base times height'],
    },
    socraticFlow: {
      initialQuestions: [
        'What is the formula for the area of a triangle?',
        'How does it differ from the rectangle formula?',
        'Why do we multiply by 1/2?',
      ],
      hints: {
        level1: [
          'A triangle is like half of a rectangle.',
          'The formula has 1/2 in it.',
        ],
        level2: [
          'Formula: A = (1/2)bh',
          'Multiply: (1/2) × 10 × 6',
        ],
        level3: [
          'A = (1/2) × 10 × 6',
          'A = (1/2) × 60',
          'A = 30 cm²',
        ],
      },
    },
  },

  {
    id: 'geometry-007',
    type: 'geometry',
    difficulty: 'hard',
    problem: {
      text: 'A rectangular garden is 12 m long and 8 m wide. A path 2 m wide surrounds it. What is the area of the path?',
      latex: '(12+4)(8+4) - 12 \\times 8',
    },
    solution: {
      answer: '88 m²',
      steps: [
        'Outer rectangle dimensions: (12+2+2) × (8+2+2) = 16 × 12',
        'Outer area: 16 × 12 = 192 m²',
        'Inner area: 12 × 8 = 96 m²',
        'Path area: 192 - 96 = 96 m²',
      ],
    },
    studentResponses: {
      correct: ['88', '88 m²', '88 square meters'],
      incorrect: ['96', '192', '20', '40'],
      partial: ['16 × 12 - 12 × 8', '192 - 96', 'outer minus inner'],
    },
    socraticFlow: {
      initialQuestions: [
        'What shapes are involved in this problem?',
        'How does the path width affect the dimensions?',
        'How can we find the area of just the path?',
      ],
      hints: {
        level1: [
          'The path surrounds the garden, creating a larger rectangle.',
          'What are the dimensions of the larger rectangle?',
          'How do we get the path area from both rectangles?',
        ],
        level2: [
          'Outer rectangle: add 2m to each side, so (12+4) × (8+4)',
          'Calculate outer area and inner area',
          'Subtract to get path area',
        ],
        level3: [
          'Outer: 16 × 12 = 192 m²',
          'Inner: 12 × 8 = 96 m²',
          'Path: 192 - 96 = 96 m²',
        ],
      },
    },
    edgeCases: {
      misconception: 'Forgetting to add path width to BOTH sides of each dimension',
      notes: 'Tests composite area calculation',
    },
  },
];
