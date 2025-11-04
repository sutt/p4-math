/**
 * OpenAI Service
 * Wrapper for OpenAI API calls
 */

import OpenAI from 'openai';
import * as logger from 'firebase-functions/logger';
import { LOG_CONFIG, sanitizeApiKey } from '../config/logging';

let openaiInstance: OpenAI | null = null;

/**
 * Get or create OpenAI client instance
 * Lazy initialization to ensure environment variables are loaded
 */
export function getOpenAI(): OpenAI {
  if (!openaiInstance) {
    const apiKey = process.env.OPENAI_API_KEY;

    if (LOG_CONFIG.logOpenAIKeyStatus) {
      // Debug: Log environment variable info on first use
      logger.info('OpenAI Environment Check', {
        hasApiKey: !!apiKey,
        keyLength: apiKey?.length || 0,
        sanitizedKey: sanitizeApiKey(apiKey),
        nodeEnv: process.env.NODE_ENV,
        functionsEmulator: process.env.FUNCTIONS_EMULATOR,
      });
    }

    if (!apiKey) {
      logger.error('OPENAI_API_KEY is missing', {
        allEnvKeys: Object.keys(process.env).filter(k => k.includes('OPENAI')),
        nodeEnv: process.env.NODE_ENV,
      });
      throw new Error('OPENAI_API_KEY environment variable is not set. Check Secret Manager configuration.');
    }

    if (apiKey.length < 20) {
      logger.error('OPENAI_API_KEY appears invalid', {
        keyLength: apiKey.length,
        sanitizedKey: sanitizeApiKey(apiKey),
      });
      throw new Error('OPENAI_API_KEY appears to be invalid (too short)');
    }

    try {
      openaiInstance = new OpenAI({
        apiKey: apiKey,
      });
      logger.info('OpenAI client initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize OpenAI client', { error });
      throw new Error('Failed to initialize OpenAI client');
    }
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

/**
 * Call OpenAI with function calling support
 */
export async function createChatCompletionWithTools(
  messages: any[], // Use any for now to handle complex message types
  tools: any[],
  options?: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
    toolChoice?: 'auto' | 'required' | 'none';
  }
) {
  const openai = getOpenAI();

  const response = await openai.chat.completions.create({
    model: options?.model || 'gpt-4o',
    messages: messages as any,
    tools,
    tool_choice: options?.toolChoice || 'auto',
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 500,
  });

  return response.choices[0]?.message;
}

export default getOpenAI;
