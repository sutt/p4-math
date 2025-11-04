/**
 * Test Problem Types
 * Type definitions for test problem dataset
 */

export type ProblemType = 'linear' | 'quadratic' | 'word_problem' | 'fractions' | 'geometry';
export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export interface TestProblem {
  /** Unique identifier for the problem */
  id: string;

  /** Problem type category */
  type: ProblemType;

  /** Difficulty level */
  difficulty: DifficultyLevel;

  /** Problem statement */
  problem: {
    /** Plain text version */
    text: string;
    /** LaTeX version (KaTeX-compatible, no delimiters) */
    latex: string;
  };

  /** Expected solution */
  solution: {
    /** Final answer */
    answer: string;
    /** Step-by-step solution path */
    steps: string[];
  };

  /** Sample student responses for testing */
  studentResponses: {
    /** Correct answers in various formats */
    correct: string[];
    /** Incorrect answers (common mistakes) */
    incorrect: string[];
    /** Partially correct answers (right track) */
    partial: string[];
  };

  /** Expected Socratic dialogue flow */
  socraticFlow: {
    /** Initial questions the tutor should ask */
    initialQuestions: string[];
    /** Hints at different escalation levels */
    hints: {
      /** Gentle guiding questions */
      level1: string[];
      /** More direct hints */
      level2: string[];
      /** Very direct guidance (but still not giving answer) */
      level3: string[];
    };
  };

  /** Edge cases and special properties */
  edgeCases?: {
    /** Common misconception this problem tests */
    misconception?: string;
    /** Whether multiple solution paths exist */
    multipleApproaches?: boolean;
    /** Special notes for testing */
    notes?: string;
  };
}

/**
 * Helper type for creating test problems with required fields
 */
export type TestProblemInput = TestProblem;
