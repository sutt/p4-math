/**
 * Socratic Teaching Engine
 * Main dialogue logic for the AI tutor
 */

import { createChatCompletion } from '../services/openai';
import { SOCRATIC_SYSTEM_PROMPT } from './prompts';
import * as logger from 'firebase-functions/logger';

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ConversationContext {
  messages: Message[];
  hintCount: number;
}

/**
 * Generate a Socratic response to the student's message
 */
export async function generateSocraticResponse(
  studentMessage: string,
  context: ConversationContext = { messages: [], hintCount: 0 }
): Promise<{ response: string; updatedContext: ConversationContext }> {
  try {
    // Build the conversation history
    const messages: Message[] = [
      { role: 'system', content: SOCRATIC_SYSTEM_PROMPT },
      ...context.messages,
      { role: 'user', content: studentMessage },
    ];

    logger.info('Generating Socratic response', {
      messageCount: messages.length,
      hintCount: context.hintCount,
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
    };

    logger.info('Socratic response generated successfully');

    return {
      response,
      updatedContext,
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
