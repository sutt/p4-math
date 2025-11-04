/**
 * Validation Types
 * Type definitions for math validation service
 */

export type ValidationResult = {
  isCorrect: boolean;
  confidence: number; // 0-1, how confident we are in the validation
  feedback?: string; // Optional human-readable feedback
  normalizedAnswer?: string; // Normalized form of the answer
  details?: {
    studentValue?: string | number;
    expectedValue?: string | number;
    method?: 'exact' | 'numeric' | 'symbolic';
    error?: string;
  };
};

export type StepValidationResult = {
  isValid: boolean;
  isCorrectDirection: boolean; // Is the step moving toward the solution?
  confidence: number;
  feedback?: string;
  details?: {
    operation?: string; // What operation was performed
    error?: string;
  };
};

export interface ValidationContext {
  problemType?: 'linear' | 'quadratic' | 'word_problem' | 'fractions' | 'geometry';
  previousStep?: string; // For step validation
  targetAnswer?: string; // For intermediate step validation
  tolerance?: number; // For numeric comparisons (default: 0.001)
}
