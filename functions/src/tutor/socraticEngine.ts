/**
 * Socratic Teaching Engine
 * Main dialogue logic for the AI tutor
 */

import { createChatCompletion } from '../services/openai';
import { SOCRATIC_SYSTEM_PROMPT } from './prompts';
import { checkResponse } from '../validation';
import type { HybridValidationResult } from '../validation';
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
  lastValidation?: HybridValidationResult;
}

/**
 * Generate a Socratic response to the student's message
 */
export async function generateSocraticResponse(
  studentMessage: string,
  context: ConversationContext = { messages: [], hintCount: 0 }
): Promise<{ response: string; updatedContext: ConversationContext; validation?: HybridValidationResult }> {
  try {
    let validationResult: HybridValidationResult | undefined;
    let enhancedSystemPrompt = SOCRATIC_SYSTEM_PROMPT;

    // If we have a problem and expected answer, use hybrid validation
    if (context.currentProblem?.expectedAnswer) {
      validationResult = await checkResponse(
        studentMessage,
        context.currentProblem.expectedAnswer,
        {
          problem: context.currentProblem.text,
          problemType: context.currentProblem.problemType,
          conversationHistory: context.messages,
          tolerance: 0.001,
        }
      );

      logger.info('Hybrid validation result', {
        isCorrect: validationResult.isCorrect,
        partiallyCorrect: validationResult.partiallyCorrect,
        confidence: validationResult.confidence,
        method: validationResult.validationMethod,
        usedLLM: validationResult.usedLLM,
        conceptualUnderstanding: validationResult.conceptualUnderstanding,
      });

      // Enhance system prompt with validation context
      if (validationResult.isCorrect) {
        enhancedSystemPrompt += `\n\nVALIDATION CONTEXT:
- Student's answer is CORRECT (confidence: ${validationResult.confidence.toFixed(2)})
- Conceptual understanding: ${validationResult.conceptualUnderstanding}
- Acknowledge their success and either explain why it's correct or move forward.`;
      } else if (validationResult.partiallyCorrect) {
        enhancedSystemPrompt += `\n\nVALIDATION CONTEXT:
- Student's answer is INCORRECT but shows ${validationResult.conceptualUnderstanding} understanding
- Partial credit: ${(validationResult.partialCredit * 100).toFixed(0)}%
- Misconceptions: ${validationResult.misconceptions?.join(', ') || 'none detected'}
- Guide them toward the correct answer through questions. They're on the right track!`;
      } else {
        enhancedSystemPrompt += `\n\nVALIDATION CONTEXT:
- Student's answer is INCORRECT (confidence: ${validationResult.confidence.toFixed(2)})
- Conceptual understanding: ${validationResult.conceptualUnderstanding}
- Misconceptions: ${validationResult.misconceptions?.join(', ') || 'none detected'}
- Don't tell them directly it's wrong. Guide them to discover the error through Socratic questions.`;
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
