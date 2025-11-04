/**
 * Chat API Endpoint
 * Handles tutoring dialogue requests
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import * as logger from 'firebase-functions/logger';
import { generateSocraticResponse } from '../tutor/socraticEngine';
import { processImage, validateImageURL } from '../vision/imageProcessor';

// Define OpenAI API key as a secret
const openaiApiKey = defineSecret('OPENAI_API_KEY');

interface ChatRequest {
  sessionId: string;
  message: string;
  userId?: string;
  conversationHistory?: Array<{ role: string; content: string }>;
  imageURL?: string;
  currentProblem?: {
    text: string;
    expectedAnswer?: string;
    problemType?: string;
  };
}

interface ChatResponse {
  message: string;
  sessionId: string;
  timestamp: number;
  extractedProblem?: {
    text: string;
    latex?: string;
    confidence: string;
    problemType?: string;
  };
  validation?: {
    isCorrect: boolean;
    confidence: number;
    feedback?: string;
  };
}

export const chat = onCall<ChatRequest, Promise<ChatResponse>>(
  { secrets: [openaiApiKey] },
  async (request) => {
  try {
    const { sessionId, message, userId, conversationHistory = [], imageURL, currentProblem } = request.data;

    // Log the request
    logger.info('Chat request received', {
      sessionId,
      userId: userId || request.auth?.uid || 'anonymous',
      messageLength: message?.length,
      historyLength: conversationHistory.length,
      hasImage: !!imageURL,
    });

    // Validate input
    if (!message || typeof message !== 'string') {
      throw new HttpsError('invalid-argument', 'Message is required');
    }

    if (!sessionId || typeof sessionId !== 'string') {
      throw new HttpsError('invalid-argument', 'Session ID is required');
    }

    let userMessage = message;
    let visionResult;

    // Process image if provided
    if (imageURL) {
      logger.info('Processing image', { imageURL });

      // Validate image URL
      if (!validateImageURL(imageURL)) {
        throw new HttpsError('invalid-argument', 'Invalid or untrusted image URL');
      }

      try {
        visionResult = await processImage(imageURL);
        logger.info('Vision extraction successful', {
          textLength: visionResult.text.length,
          confidence: visionResult.confidence,
          problemType: visionResult.problemType,
        });

        // Prepend extracted problem to user message
        userMessage = `[Extracted from image]\n${visionResult.text}\n\n${message}`;
      } catch (error) {
        logger.error('Vision processing failed', { error });
        throw new HttpsError('internal', 'Failed to process image. Please try again.');
      }
    }

    // Build conversation context from history
    const context = {
      messages: conversationHistory.map((msg: any) => ({
        role: msg.role as 'system' | 'user' | 'assistant',
        content: msg.content,
      })),
      hintCount: 0, // TODO: Track hint count in session state
      currentProblem,
    };

    // Generate Socratic response (with validation if problem context provided)
    const result = await generateSocraticResponse(userMessage, context);

    const response: ChatResponse = {
      message: result.response,
      sessionId,
      timestamp: Date.now(),
      ...(visionResult && {
        extractedProblem: {
          text: visionResult.text,
          latex: visionResult.latex,
          confidence: visionResult.confidence,
          problemType: visionResult.problemType,
        },
      }),
      ...(result.validation && {
        validation: {
          isCorrect: result.validation.isCorrect,
          confidence: result.validation.confidence,
          feedback: result.validation.feedback,
        },
      }),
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
