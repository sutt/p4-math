/**
 * OpenAI Service
 * Wrapper for OpenAI API calls
 */

import OpenAI from 'openai';
import * as logger from 'firebase-functions/logger';

let openaiInstance: OpenAI | null = null;

/**
 * Get or create OpenAI client instance
 * Lazy initialization to ensure environment variables are loaded
 */
export function getOpenAI(): OpenAI {
  if (!openaiInstance) {
    // Debug: Log environment variable info on first use
    logger.info('OpenAI Environment Check', {
      hasApiKey: !!process.env.OPENAI_API_KEY,
      keyLength: process.env.OPENAI_API_KEY?.length || 0,
      keyPrefix: process.env.OPENAI_API_KEY?.substring(0, 10) || 'MISSING',
      nodeEnv: process.env.NODE_ENV,
    });

    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY environment variable is not set');
    }

    openaiInstance = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return openaiInstance;
}

/**
 * Call OpenAI Chat Completion API
 */
export async function createChatCompletion(
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  options?: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
  }
) {
  const openai = getOpenAI();
  const response = await openai.chat.completions.create({
    model: options?.model || 'gpt-4o',
    messages,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 500,
  });

  return response.choices[0]?.message?.content || '';
}

/**
 * Call OpenAI Vision API for image processing
 */
export async function analyzeImage(
  imageUrl: string,
  prompt: string,
  options?: {
    model?: string;
    maxTokens?: number;
  }
) {
  const openai = getOpenAI();
  const response = await openai.chat.completions.create({
    model: options?.model || 'gpt-4o',
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: imageUrl } },
        ],
      },
    ],
    max_tokens: options?.maxTokens ?? 500,
  });

  return response.choices[0]?.message?.content || '';
}

export default getOpenAI;
