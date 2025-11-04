/**
 * Manual Validation Service Tests
 * Run with: npm run test:validation
 */

import { validateEquivalence, validateStep } from '../src/validation';

console.log('='.repeat(60));
console.log('Math Validation Service - Manual Tests');
console.log('='.repeat(60));
console.log();

/**
 * Test 1: Equivalence Validation - Linear Equations
 */
console.log('Test 1: Linear Equation Equivalence');
console.log('-'.repeat(60));

const linearTests = [
  { student: '4', correct: '4', description: 'Exact match' },
  { student: 'x = 4', correct: '4', description: 'With variable assignment' },
  { student: '2+2', correct: '4', description: 'Expression evaluation' },
  { student: '8/2', correct: '4', description: 'Division' },
  { student: '4.0', correct: '4', description: 'Decimal vs integer' },
  { student: '5', correct: '4', description: 'Incorrect answer' },
  { student: '3.999', correct: '4', description: 'Close but not within tolerance' },
];

linearTests.forEach(test => {
  const result = validateEquivalence(test.student, test.correct);
  console.log(`  ${test.description}:`);
  console.log(`    Student: "${test.student}" vs Correct: "${test.correct}"`);
  console.log(`    ✓ Result: ${result.isCorrect ? '✅ CORRECT' : '❌ INCORRECT'}`);
  console.log(`    ✓ Confidence: ${(result.confidence * 100).toFixed(0)}%`);
  console.log(`    ✓ Method: ${result.details?.method}`);
  console.log();
});

/**
 * Test 2: Fractions
 */
console.log('Test 2: Fraction Equivalence');
console.log('-'.repeat(60));

const fractionTests = [
  { student: '1/2', correct: '0.5', description: 'Fraction vs decimal' },
  { student: '2/4', correct: '1/2', description: 'Equivalent fractions' },
  { student: '3/4', correct: '0.75', description: 'Fraction to decimal' },
  { student: '10/3', correct: '3.333', description: 'Repeating decimal (within tolerance)' },
];

fractionTests.forEach(test => {
  const result = validateEquivalence(test.student, test.correct, { tolerance: 0.001 });
  console.log(`  ${test.description}:`);
  console.log(`    Student: "${test.student}" vs Correct: "${test.correct}"`);
  console.log(`    ✓ Result: ${result.isCorrect ? '✅ CORRECT' : '❌ INCORRECT'}`);
  console.log(`    ✓ Confidence: ${(result.confidence * 100).toFixed(0)}%`);
  console.log();
});

/**
 * Test 3: Algebraic Expressions
 */
console.log('Test 3: Algebraic Expression Equivalence');
console.log('-'.repeat(60));

const algebraTests = [
  { student: '2x + 4', correct: '4 + 2x', description: 'Commutative property' },
  { student: '3x', correct: 'x + x + x', description: 'Different forms' },
  { student: 'x^2', correct: 'x*x', description: 'Exponent notation' },
];

algebraTests.forEach(test => {
  const result = validateEquivalence(test.student, test.correct);
  console.log(`  ${test.description}:`);
  console.log(`    Student: "${test.student}" vs Correct: "${test.correct}"`);
  console.log(`    ✓ Result: ${result.isCorrect ? '✅ CORRECT' : '❌ INCORRECT'}`);
  console.log(`    ✓ Confidence: ${(result.confidence * 100).toFixed(0)}%`);
  console.log(`    ✓ Normalized: ${result.normalizedAnswer}`);
  console.log();
});

/**
 * Test 4: Step Validation
 */
console.log('Test 4: Step Validation');
console.log('-'.repeat(60));

const stepTests = [
  {
    prev: '2x + 5 = 13',
    curr: '2x = 8',
    description: 'Subtract 5 from both sides',
  },
  {
    prev: '2x = 8',
    curr: 'x = 4',
    description: 'Divide both sides by 2',
  },
  {
    prev: 'x^2 = 16',
    curr: 'x = 4',
    description: 'Take square root (incomplete - missing negative)',
  },
  {
    prev: '3x + 2 = 11',
    curr: '3x = 9',
    description: 'Valid subtraction step',
  },
];

stepTests.forEach(test => {
  const result = validateStep(test.prev, test.curr);
  console.log(`  ${test.description}:`);
  console.log(`    Previous: "${test.prev}"`);
  console.log(`    Current:  "${test.curr}"`);
  console.log(`    ✓ Valid: ${result.isValid ? '✅ YES' : '❌ NO'}`);
  console.log(`    ✓ Correct Direction: ${result.isCorrectDirection ? '✅ YES' : '❌ NO'}`);
  console.log(`    ✓ Confidence: ${(result.confidence * 100).toFixed(0)}%`);
  console.log(`    ✓ Feedback: ${result.feedback}`);
  console.log();
});

/**
 * Test 5: Edge Cases
 */
console.log('Test 5: Edge Cases');
console.log('-'.repeat(60));

const edgeCaseTests = [
  { student: '0', correct: '0', description: 'Zero' },
  { student: '-5', correct: '-5', description: 'Negative number' },
  { student: '(2+3)*4', correct: '20', description: 'Order of operations' },
  { student: '2(x+3)', correct: '2x+6', description: 'Distributive property' },
];

edgeCaseTests.forEach(test => {
  const result = validateEquivalence(test.student, test.correct);
  console.log(`  ${test.description}:`);
  console.log(`    Student: "${test.student}" vs Correct: "${test.correct}"`);
  console.log(`    ✓ Result: ${result.isCorrect ? '✅ CORRECT' : '❌ INCORRECT'}`);
  console.log(`    ✓ Confidence: ${(result.confidence * 100).toFixed(0)}%`);
  if (result.details?.error) {
    console.log(`    ⚠ Error: ${result.details.error}`);
  }
  console.log();
});

console.log('='.repeat(60));
console.log('Tests Complete!');
console.log('='.repeat(60));
