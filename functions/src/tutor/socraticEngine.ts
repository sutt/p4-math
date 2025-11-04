/**
 * Socratic Teaching Engine
 * Main dialogue logic for the AI tutor
 */

import { createChatCompletion } from '../services/openai';
import { SOCRATIC_SYSTEM_PROMPT } from './prompts';
import { validateEquivalence } from '../validation';
import type { ValidationResult } from '../validation';
import * as logger from 'firebase-functions/logger';

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ConversationContext {
  messages: Message[];
  hintCount: number;
  currentProblem?: {
    text: string;
    expectedAnswer?: string;
    problemType?: string;
  };
  lastValidation?: ValidationResult;
}

/**
 * Generate a Socratic response to the student's message
 */
export async function generateSocraticResponse(
  studentMessage: string,
  context: ConversationContext = { messages: [], hintCount: 0 }
): Promise<{ response: string; updatedContext: ConversationContext; validation?: ValidationResult }> {
  try {
    let validationResult: ValidationResult | undefined;
    let enhancedSystemPrompt = SOCRATIC_SYSTEM_PROMPT;

    // If we have a problem and expected answer, validate the student's response
    if (context.currentProblem?.expectedAnswer) {
      validationResult = validateEquivalence(
        studentMessage,
        context.currentProblem.expectedAnswer,
        {
          problemType: context.currentProblem.problemType as any,
          tolerance: 0.001,
        }
      );

      logger.info('Validation result', {
        isCorrect: validationResult.isCorrect,
        confidence: validationResult.confidence,
        method: validationResult.details?.method,
      });

      // Enhance system prompt with validation context
      if (validationResult.isCorrect) {
        enhancedSystemPrompt += `\n\nIMPORTANT: The student's latest answer is CORRECT (confidence: ${validationResult.confidence.toFixed(2)}). Acknowledge this and guide them to understand why it's correct or move to the next step.`;
      } else {
        enhancedSystemPrompt += `\n\nIMPORTANT: The student's latest answer is INCORRECT (confidence: ${validationResult.confidence.toFixed(2)}). Don't tell them directly it's wrong, but guide them to discover the error through questions.`;
      }
    }

    // Build the conversation history
    const messages: Message[] = [
      { role: 'system', content: enhancedSystemPrompt },
      ...context.messages,
      { role: 'user', content: studentMessage },
    ];

    logger.info('Generating Socratic response', {
      messageCount: messages.length,
      hintCount: context.hintCount,
      hasValidation: !!validationResult,
      isCorrect: validationResult?.isCorrect,
    });

    // Call OpenAI
    const response = await createChatCompletion(messages, {
      temperature: 0.7,
      maxTokens: 300,
    });

    // Update context
    const updatedContext: ConversationContext = {
      messages: [
        ...context.messages,
        { role: 'user', content: studentMessage },
        { role: 'assistant', content: response },
      ],
      hintCount: context.hintCount,
      currentProblem: context.currentProblem,
      lastValidation: validationResult,
    };

    logger.info('Socratic response generated successfully');

    return {
      response,
      updatedContext,
      validation: validationResult,
    };
  } catch (error) {
    logger.error('Error generating Socratic response:', error);
    throw new Error('Failed to generate tutor response');
  }
}

/**
 * Start a new tutoring session with a problem
 */
export async function startTutoringSession(problem: string): Promise<{
  response: string;
  context: ConversationContext;
}> {
  logger.info('Starting new tutoring session', { problem });

  const initialMessage = `I need help with this problem: ${problem}`;

  const result = await generateSocraticResponse(initialMessage, {
    messages: [],
    hintCount: 0,
  });

  return {
    response: result.response,
    context: result.updatedContext,
  };
}
