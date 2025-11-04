/**
 * AI Tools Test
 * Tests the function calling tools
 *
 * Run with: npm run test:tools
 *
 * NOTE: Makes real OpenAI API calls
 */

import { executeCheckAnswer, executeGenerateHint, executeAssessProgress } from '../src/tutor/tools';

console.log('='.repeat(60));
console.log('AI Tools - Manual Tests');
console.log('NOTE: This makes real API calls to OpenAI');
console.log('='.repeat(60));
console.log();

/**
 * Test 1: check_answer tool
 */
async function testCheckAnswer() {
  console.log('Test 1: check_answer Tool');
  console.log('-'.repeat(60));

  const tests = [
    {
      description: 'Correct answer',
      params: {
        studentAnswer: '4',
        correctAnswer: '4',
        problemText: '2x + 5 = 13',
        problemType: 'linear' as const,
      },
    },
    {
      description: 'Wrong answer with understanding',
      params: {
        studentAnswer: 'x = 8 because I subtracted 5 from 13',
        correctAnswer: '4',
        problemText: '2x + 5 = 13',
        problemType: 'linear' as const,
      },
    },
  ];

  for (const test of tests) {
    console.log(`  ${test.description}`);
    console.log(`  Student: "${test.params.studentAnswer}"`);

    const result = await executeCheckAnswer(test.params);
    const parsed = JSON.parse(result);

    console.log(`    ✓ Correct: ${parsed.isCorrect ? '✅' : '❌'}`);
    console.log(`    ✓ Partial: ${parsed.partiallyCorrect ? '✅' : '❌'}`);
    console.log(`    ✓ Understanding: ${parsed.conceptualUnderstanding}`);
    console.log(`    ✓ Partial Credit: ${(parsed.partialCredit * 100).toFixed(0)}%`);
    console.log(`    ✓ Feedback: ${parsed.feedback}`);
    if (parsed.misconceptions?.length) {
      console.log(`    ⚠ Misconceptions: ${parsed.misconceptions.join(', ')}`);
    }
    console.log();
  }
}

/**
 * Test 2: generate_hint tool
 */
async function testGenerateHint() {
  console.log('Test 2: generate_hint Tool');
  console.log('-'.repeat(60));

  const levels = [1, 2, 3];

  for (const level of levels) {
    console.log(`  Level ${level} Hint`);

    const result = await executeGenerateHint({
      hintLevel: level,
      problemText: '2x + 5 = 13',
      studentProgress: 'I tried adding 5 to both sides but got confused',
      misconceptions: ['adding instead of subtracting'],
    });

    const parsed = JSON.parse(result);

    console.log(`    ✓ Hint: ${parsed.hint}`);
    console.log(`    ✓ Suggestion: ${parsed.suggestion}`);
    console.log();
  }
}

/**
 * Test 3: assess_progress tool
 */
async function testAssessProgress() {
  console.log('Test 3: assess_progress Tool');
  console.log('-'.repeat(60));

  const tests = [
    {
      description: 'Making progress (1 attempt)',
      params: {
        problemText: '2x + 5 = 13',
        conversationSummary: 'Student asked for help, we discussed the first step',
        attemptsCount: 1,
      },
    },
    {
      description: 'Struggling (4 attempts)',
      params: {
        problemText: '2x + 5 = 13',
        conversationSummary: 'Student has tried multiple approaches but keeps making errors',
        attemptsCount: 4,
      },
    },
    {
      description: 'Needs reset (6 attempts)',
      params: {
        problemText: '2x + 5 = 13',
        conversationSummary: 'Student is very confused and frustrated',
        attemptsCount: 6,
      },
    },
  ];

  for (const test of tests) {
    console.log(`  ${test.description}`);

    const result = await executeAssessProgress(test.params);
    const parsed = JSON.parse(result);

    console.log(`    ✓ Status: ${parsed.status}`);
    console.log(`    ✓ Action: ${parsed.recommendedAction}`);
    console.log(`    ✓ Escalate Hint: ${parsed.shouldEscalateHint ? 'Yes' : 'No'}`);
    console.log(`    ✓ Offer Solution: ${parsed.shouldOfferSolution ? 'Yes' : 'No'}`);
    console.log(`    ✓ Encouragement: ${parsed.encouragement}`);
    console.log();
  }
}

/**
 * Run all tests
 */
async function runTests() {
  try {
    await testCheckAnswer();
    await testGenerateHint();
    await testAssessProgress();

    console.log('='.repeat(60));
    console.log('All Tests Complete!');
    console.log('='.repeat(60));
  } catch (error) {
    console.error('Test error:', error);
    process.exit(1);
  }
}

runTests();
