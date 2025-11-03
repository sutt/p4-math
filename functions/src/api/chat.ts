/**
 * Chat API Endpoint
 * Handles tutoring dialogue requests
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import * as logger from 'firebase-functions/logger';
import { generateSocraticResponse } from '../tutor/socraticEngine';

// Define OpenAI API key as a secret
const openaiApiKey = defineSecret('OPENAI_API_KEY');

interface ChatRequest {
  sessionId: string;
  message: string;
  userId?: string;
  conversationHistory?: Array<{ role: string; content: string }>;
}

interface ChatResponse {
  message: string;
  sessionId: string;
  timestamp: number;
}

export const chat = onCall<ChatRequest, Promise<ChatResponse>>(
  { secrets: [openaiApiKey] },
  async (request) => {
  try {
    const { sessionId, message, userId, conversationHistory = [] } = request.data;

    // Log the request
    logger.info('Chat request received', {
      sessionId,
      userId: userId || request.auth?.uid || 'anonymous',
      messageLength: message?.length,
      historyLength: conversationHistory.length,
    });

    // Validate input
    if (!message || typeof message !== 'string') {
      throw new HttpsError('invalid-argument', 'Message is required');
    }

    if (!sessionId || typeof sessionId !== 'string') {
      throw new HttpsError('invalid-argument', 'Session ID is required');
    }

    // Build conversation context from history
    const context = {
      messages: conversationHistory.map((msg: any) => ({
        role: msg.role as 'system' | 'user' | 'assistant',
        content: msg.content,
      })),
      hintCount: 0, // TODO: Track hint count in session state
    };

    // Generate Socratic response
    const result = await generateSocraticResponse(message, context);

    const response: ChatResponse = {
      message: result.response,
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
  }
);
