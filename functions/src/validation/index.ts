/**
 * Validation Service
 * Main export for math validation functionality
 */

// Math-only validation
export {
  validateEquivalence,
  validateStep,
  validateMultipleChoice,
} from './mathValidator';

export type {
  ValidationResult,
  StepValidationResult,
  ValidationContext,
} from './types';

// LLM validation
export {
  validateWithLLM,
  type LLMValidationResult,
} from './llmValidator';

// Hybrid validation (recommended)
export {
  checkResponse,
  checkMultipleResponses,
  type HybridValidationResult,
} from './responseChecker';
