/**
 * Response Checker - Hybrid Validation System
 * Combines math.js validation with LLM-based conceptual assessment
 */

import { validateEquivalence } from './mathValidator';
import type { ValidationResult } from './types';
import { validateWithLLM, type LLMValidationResult } from './llmValidator';
import * as logger from 'firebase-functions/logger';

export interface HybridValidationResult {
  isCorrect: boolean;
  partiallyCorrect: boolean;
  confidence: number; // Combined confidence 0-1

  // Detailed breakdown
  mathValidation?: ValidationResult;
  llmValidation?: LLMValidationResult;

  // Combined assessment
  conceptualUnderstanding: 'good' | 'partial' | 'poor';
  partialCredit: number; // 0-1 scale
  feedback: string;
  reasoning: string;

  // Guidance
  misconceptions?: string[];
  nextSteps?: string[];

  // Metadata
  validationMethod: 'math-only' | 'llm-only' | 'hybrid';
  usedLLM: boolean;
}

export interface ValidationContext {
  problem?: string;
  problemType?: string;
  conversationHistory?: Array<{ role: string; content: string }>;
  tolerance?: number;
  skipLLM?: boolean; // For performance optimization
}

/**
 * Main hybrid validation function
 * Strategy:
 * 1. Try math.js first (fast, deterministic)
 * 2. Use LLM for conceptual assessment when:
 *    - Math validation fails/uncertain
 *    - Answer is wrong but want to check understanding
 *    - Assessing partial correctness
 */
export async function checkResponse(
  studentResponse: string,
  correctAnswer: string,
  context: ValidationContext = {}
): Promise<HybridValidationResult> {
  logger.info('Starting hybrid validation', {
    studentResponseLength: studentResponse.length,
    hasContext: !!context.problem,
  });

  // Step 1: Always try math.js validation first (fast and free)
  const mathResult = validateEquivalence(studentResponse, correctAnswer, {
    problemType: context.problemType as any,
    tolerance: context.tolerance,
  });

  logger.info('Math validation result', {
    isCorrect: mathResult.isCorrect,
    confidence: mathResult.confidence,
    method: mathResult.details?.method,
  });

  // Step 2: Decide if we need LLM validation
  const needsLLM = shouldUseLLM(mathResult, context);

  if (!needsLLM) {
    // Math validation is confident enough
    return buildResultFromMathOnly(mathResult, studentResponse, correctAnswer);
  }

  // Step 3: Run LLM validation for conceptual understanding
  logger.info('Running LLM validation for conceptual assessment');

  const llmResult = await validateWithLLM(studentResponse, correctAnswer, {
    problem: context.problem || '',
    problemType: context.problemType,
    conversationHistory: context.conversationHistory,
  });

  // Step 4: Combine results
  return combineValidationResults(mathResult, llmResult, studentResponse, correctAnswer);
}

/**
 * Determine if LLM validation is needed
 */
function shouldUseLLM(mathResult: ValidationResult, context: ValidationContext): boolean {
  // Skip if explicitly disabled
  if (context.skipLLM) {
    return false;
  }

  // Use LLM if:
  // 1. Math validation has low confidence (< 0.8)
  if (mathResult.confidence < 0.8) {
    logger.info('Using LLM: math confidence too low', { confidence: mathResult.confidence });
    return true;
  }

  // 2. Answer is incorrect (want to assess understanding for partial credit)
  if (!mathResult.isCorrect) {
    logger.info('Using LLM: answer incorrect, assessing understanding');
    return true;
  }

  // 3. No problem context and math failed (can't assess understanding without context)
  if (!context.problem && !mathResult.isCorrect) {
    logger.info('Skipping LLM: no problem context available');
    return false;
  }

  // Otherwise, math validation is sufficient
  return false;
}

/**
 * Build result from math validation only
 */
function buildResultFromMathOnly(
  mathResult: ValidationResult,
  studentResponse: string,
  correctAnswer: string
): HybridValidationResult {
  const isCorrect = mathResult.isCorrect;
  const confidence = mathResult.confidence;

  return {
    isCorrect,
    partiallyCorrect: false, // Can't determine without LLM
    confidence,
    mathValidation: mathResult,
    conceptualUnderstanding: isCorrect ? 'good' : 'poor',
    partialCredit: isCorrect ? 1.0 : 0.0,
    feedback: mathResult.feedback || (isCorrect ? 'Correct!' : 'Not quite right.'),
    reasoning: `Mathematical validation: ${isCorrect ? 'answer is correct' : 'answer does not match'}`,
    validationMethod: 'math-only',
    usedLLM: false,
  };
}

/**
 * Combine math and LLM validation results
 * Weighting: Math.js = 0.7, LLM = 0.3 for correctness
 */
function combineValidationResults(
  mathResult: ValidationResult,
  llmResult: LLMValidationResult,
  studentResponse: string,
  correctAnswer: string
): HybridValidationResult {
  // Determine correctness
  const mathIsCorrect = mathResult.isCorrect;

  // If math says correct, it's correct (math is deterministic)
  const isCorrect = mathIsCorrect;

  // Partially correct: wrong answer but good/partial understanding
  const partiallyCorrect = !mathIsCorrect && llmResult.conceptualUnderstanding !== 'poor';

  // Combine confidence: weighted average (70% math, 30% LLM)
  const mathConfidence = mathResult.confidence;
  const llmConfidence = llmResult.confidence;
  const combinedConfidence = (mathConfidence * 0.7) + (llmConfidence * 0.3);

  // Conceptual understanding from LLM
  const conceptualUnderstanding = llmResult.conceptualUnderstanding;

  // Partial credit calculation
  let partialCredit: number;
  if (isCorrect) {
    partialCredit = 1.0;
  } else if (llmResult.conceptualUnderstanding === 'good') {
    // Good understanding but wrong answer (likely calculation error)
    partialCredit = 0.7;
  } else if (llmResult.conceptualUnderstanding === 'partial') {
    // Some understanding
    partialCredit = llmResult.partialCredit || 0.4;
  } else {
    // Poor understanding
    partialCredit = 0.1;
  }

  // Build feedback
  const feedback = buildFeedback(isCorrect, partiallyCorrect, conceptualUnderstanding, llmResult);

  // Combined reasoning
  const reasoning = buildReasoning(mathResult, llmResult, isCorrect, partiallyCorrect);

  return {
    isCorrect,
    partiallyCorrect,
    confidence: combinedConfidence,
    mathValidation: mathResult,
    llmValidation: llmResult,
    conceptualUnderstanding,
    partialCredit,
    feedback,
    reasoning,
    misconceptions: llmResult.misconceptions,
    nextSteps: llmResult.nextSteps,
    validationMethod: 'hybrid',
    usedLLM: true,
  };
}

/**
 * Build human-readable feedback
 */
function buildFeedback(
  isCorrect: boolean,
  partiallyCorrect: boolean,
  understanding: 'good' | 'partial' | 'poor',
  llmResult: LLMValidationResult
): string {
  if (isCorrect) {
    return 'Correct! ' + (llmResult.reasoning || 'Great work!');
  }

  if (partiallyCorrect) {
    if (understanding === 'good') {
      return "You're on the right track! " + (llmResult.reasoning || 'Check your calculation.');
    }
    return 'Getting closer! ' + (llmResult.reasoning || 'Keep thinking about it.');
  }

  return 'Not quite. ' + (llmResult.reasoning || 'Let\'s think about this differently.');
}

/**
 * Build reasoning explanation
 */
function buildReasoning(
  mathResult: ValidationResult,
  llmResult: LLMValidationResult,
  isCorrect: boolean,
  partiallyCorrect: boolean
): string {
  const parts: string[] = [];

  // Math validation part
  parts.push(`Math validation: ${mathResult.isCorrect ? 'correct' : 'incorrect'} (confidence: ${(mathResult.confidence * 100).toFixed(0)}%)`);

  // LLM assessment part
  parts.push(`Conceptual understanding: ${llmResult.conceptualUnderstanding} (confidence: ${(llmResult.confidence * 100).toFixed(0)}%)`);

  // Overall assessment
  if (isCorrect) {
    parts.push('Overall: Answer is mathematically correct');
  } else if (partiallyCorrect) {
    parts.push(`Overall: Shows ${llmResult.conceptualUnderstanding} understanding but answer is incorrect`);
  } else {
    parts.push('Overall: Answer is incorrect with limited understanding');
  }

  return parts.join('. ');
}

/**
 * Batch validation (for testing multiple responses)
 */
export async function checkMultipleResponses(
  responses: Array<{ student: string; correct: string }>,
  context: ValidationContext = {}
): Promise<HybridValidationResult[]> {
  const results: HybridValidationResult[] = [];

  for (const { student, correct } of responses) {
    const result = await checkResponse(student, correct, context);
    results.push(result);
  }

  return results;
}
