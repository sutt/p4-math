/**
 * Validation Service
 * Main export for math validation functionality
 */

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
