/**
 * Hybrid Validation Test
 * Tests the combination of math.js + LLM validation
 *
 * Run with: npm run test:hybrid
 *
 * NOTE: This test makes real OpenAI API calls for LLM validation
 * Make sure OPENAI_API_KEY is set in environment
 */

import { checkResponse } from '../src/validation';

console.log('='.repeat(60));
console.log('Hybrid Validation System - Manual Tests');
console.log('NOTE: This makes real API calls to OpenAI');
console.log('='.repeat(60));
console.log();

/**
 * Test 1: Correct answers (should use math-only)
 */
async function testCorrectAnswers() {
  console.log('Test 1: Correct Answers (Math-Only Expected)');
  console.log('-'.repeat(60));

  const tests = [
    { student: '4', correct: '4', problem: '2x + 5 = 13' },
    { student: 'x = 4', correct: '4', problem: '2x + 5 = 13' },
  ];

  for (const test of tests) {
    console.log(`  Problem: "${test.problem}"`);
    console.log(`  Student: "${test.student}" vs Correct: "${test.correct}"`);

    const result = await checkResponse(test.student, test.correct, {
      problem: test.problem,
      problemType: 'linear',
    });

    console.log(`    ✓ Result: ${result.isCorrect ? '✅ CORRECT' : '❌ INCORRECT'}`);
    console.log(`    ✓ Confidence: ${(result.confidence * 100).toFixed(0)}%`);
    console.log(`    ✓ Method: ${result.validationMethod}`);
    console.log(`    ✓ Used LLM: ${result.usedLLM ? 'Yes' : 'No'}`);
    console.log(`    ✓ Feedback: ${result.feedback}`);
    console.log();
  }
}

/**
 * Test 2: Wrong answers with good understanding (should use hybrid)
 */
async function testPartialCredit() {
  console.log('Test 2: Partial Credit (Hybrid Expected)');
  console.log('-'.repeat(60));

  const tests = [
    {
      student: 'I need to subtract 5 from both sides first',
      correct: '4',
      problem: '2x + 5 = 13',
      description: 'Describes correct approach but no answer',
    },
    {
      student: 'x = 8 because 13 - 5 = 8',
      correct: '4',
      problem: '2x + 5 = 13',
      description: 'Correct first step, forgot to divide',
    },
  ];

  for (const test of tests) {
    console.log(`  ${test.description}`);
    console.log(`  Problem: "${test.problem}"`);
    console.log(`  Student: "${test.student}"`);
    console.log(`  Expected: "${test.correct}"`);

    const result = await checkResponse(test.student, test.correct, {
      problem: test.problem,
      problemType: 'linear',
    });

    console.log(`    ✓ Correct: ${result.isCorrect ? '✅ Yes' : '❌ No'}`);
    console.log(`    ✓ Partially Correct: ${result.partiallyCorrect ? '✅ Yes' : '❌ No'}`);
    console.log(`    ✓ Understanding: ${result.conceptualUnderstanding}`);
    console.log(`    ✓ Partial Credit: ${(result.partialCredit * 100).toFixed(0)}%`);
    console.log(`    ✓ Confidence: ${(result.confidence * 100).toFixed(0)}%`);
    console.log(`    ✓ Method: ${result.validationMethod}`);
    console.log(`    ✓ Used LLM: ${result.usedLLM ? 'Yes' : 'No'}`);
    console.log(`    ✓ Feedback: ${result.feedback}`);
    if (result.misconceptions?.length) {
      console.log(`    ⚠ Misconceptions: ${result.misconceptions.join(', ')}`);
    }
    console.log();
  }
}

/**
 * Test 3: Wrong answers with poor understanding
 */
async function testPoorUnderstanding() {
  console.log('Test 3: Poor Understanding (Hybrid Expected)');
  console.log('-'.repeat(60));

  const tests = [
    {
      student: '18',
      correct: '4',
      problem: '2x + 5 = 13',
      description: 'Added instead of subtracting',
    },
    {
      student: 'I have no idea',
      correct: '4',
      problem: '2x + 5 = 13',
      description: 'Complete confusion',
    },
  ];

  for (const test of tests) {
    console.log(`  ${test.description}`);
    console.log(`  Problem: "${test.problem}"`);
    console.log(`  Student: "${test.student}"`);

    const result = await checkResponse(test.student, test.correct, {
      problem: test.problem,
      problemType: 'linear',
    });

    console.log(`    ✓ Correct: ${result.isCorrect ? '✅ Yes' : '❌ No'}`);
    console.log(`    ✓ Understanding: ${result.conceptualUnderstanding}`);
    console.log(`    ✓ Partial Credit: ${(result.partialCredit * 100).toFixed(0)}%`);
    console.log(`    ✓ Method: ${result.validationMethod}`);
    console.log(`    ✓ Feedback: ${result.feedback}`);
    if (result.misconceptions?.length) {
      console.log(`    ⚠ Misconceptions: ${result.misconceptions.join(', ')}`);
    }
    if (result.nextSteps?.length) {
      console.log(`    → Next Steps: ${result.nextSteps.join(', ')}`);
    }
    console.log();
  }
}

/**
 * Run all tests
 */
async function runTests() {
  try {
    await testCorrectAnswers();
    await testPartialCredit();
    await testPoorUnderstanding();

    console.log('='.repeat(60));
    console.log('All Tests Complete!');
    console.log('='.repeat(60));
  } catch (error) {
    console.error('Test error:', error);
    process.exit(1);
  }
}

runTests();
