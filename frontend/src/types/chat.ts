/**
 * Chat and Message Types
 */

export type MessageRole = 'user' | 'assistant' | 'system';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  latex?: string;
  timestamp: number;
  metadata?: MessageMetadata;
}

export interface MessageMetadata {
  problemType?: ProblemType;
  validationResult?: ValidationResult;
  hintLevel?: number;
}

export interface ValidationResult {
  isCorrect: boolean;
  isPartiallyCorrect: boolean;
  explanation: string;
  mathematicallyEquivalent?: boolean;
  conceptuallySound?: boolean;
}

export type ProblemType =
  | 'linear'
  | 'quadratic'
  | 'word_problem'
  | 'fractions'
  | 'geometry';

export interface TutoringSession {
  sessionId: string;
  userId?: string;
  problem?: Problem;
  messages: Message[];
  state: SessionState;
  createdAt: number;
}

export interface SessionState {
  hintCount: number;
  currentStep: string;
  studentUnderstanding: 'high' | 'medium' | 'low';
}

export interface Problem {
  id: string;
  type: ProblemType;
  text: string;
  latex?: string;
  imageUrl?: string;
  parsedAt: number;
}
