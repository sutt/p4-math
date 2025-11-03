/**
 * Chat API Endpoint
 * Handles tutoring dialogue requests
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as logger from 'firebase-functions/logger';

interface ChatRequest {
  sessionId: string;
  message: string;
  userId?: string;
}

interface ChatResponse {
  message: string;
  sessionId: string;
  timestamp: number;
}

export const chat = onCall<ChatRequest, Promise<ChatResponse>>(async (request) => {
  try {
    const { sessionId, message, userId } = request.data;

    // Log the request
    logger.info('Chat request received', {
      sessionId,
      userId: userId || request.auth?.uid || 'anonymous',
      messageLength: message?.length,
    });

    // Validate input
    if (!message || typeof message !== 'string') {
      throw new HttpsError('invalid-argument', 'Message is required');
    }

    if (!sessionId || typeof sessionId !== 'string') {
      throw new HttpsError('invalid-argument', 'Session ID is required');
    }

    // TODO: In Phase 2, this will call the Socratic engine
    // For now, return a simple response
    const response: ChatResponse = {
      message: `Echo: ${message} (This is a placeholder. OpenAI integration coming in Phase 2!)`,
      sessionId,
      timestamp: Date.now(),
    };

    logger.info('Chat response sent', { sessionId });

    return response;
  } catch (error) {
    logger.error('Chat error:', error);

    if (error instanceof HttpsError) {
      throw error;
    }

    throw new HttpsError('internal', 'An error occurred processing your request');
  }
});
