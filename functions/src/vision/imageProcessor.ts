/**
 * Image Processing Service
 * Uses GPT-4 Vision to extract math problems from images
 */

import * as logger from 'firebase-functions/logger';
import { getOpenAI } from '../services/openai';
import { LOG_CONFIG } from '../config/logging';

export interface VisionResult {
  text: string;
  latex?: string;
  confidence: 'high' | 'medium' | 'low';
  problemType?: 'linear' | 'quadratic' | 'word_problem' | 'fractions' | 'geometry' | 'other';
}

const VISION_SYSTEM_PROMPT = `You are a specialized OCR system for mathematical problems. Your task is to:

1. Accurately extract the math problem from the image
2. Convert mathematical notation to LaTeX format when possible
3. Identify the type of math problem
4. Assess your confidence in the extraction

Return a JSON object with:
- text: The extracted problem in plain text
- latex: The problem in LaTeX format (if applicable)
- confidence: 'high', 'medium', or 'low' based on image quality and clarity
- problemType: 'linear', 'quadratic', 'word_problem', 'fractions', 'geometry', or 'other'

Examples:
- For "2x + 5 = 13", return latex: "2x + 5 = 13", problemType: "linear"
- For "x² - 5x + 6 = 0", return latex: "x^2 - 5x + 6 = 0", problemType: "quadratic"
- For word problems, extract the full text and set problemType to "word_problem"
- For fraction problems like "1/2 + 1/3", return latex: "\\frac{1}{2} + \\frac{1}{3}", problemType: "fractions"

Be precise and thorough in your extraction.`;

/**
 * Convert a localhost image URL to base64 data URL
 * @param imageURL The localhost URL to fetch and convert
 * @returns Base64 data URL
 */
async function convertLocalhostToBase64(imageURL: string): Promise<string> {
  if (LOG_CONFIG.logVisionUrlType) {
    logger.info('Converting localhost image to base64', { imageURL });
  }

  try {
    // Fetch the image from the emulator
    const response = await fetch(imageURL);
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.statusText}`);
    }

    // Get the image as an array buffer
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Detect content type from response headers
    const contentType = response.headers.get('content-type') || 'image/jpeg';

    // Convert to base64
    const base64 = buffer.toString('base64');
    const dataUrl = `data:${contentType};base64,${base64}`;

    if (LOG_CONFIG.logVisionBase64Size) {
      logger.info('Image converted to base64', {
        originalSize: buffer.length,
        base64Size: base64.length,
        contentType,
      });
    }

    return dataUrl;
  } catch (error) {
    logger.error('Failed to convert image to base64', { error, imageURL });
    throw new Error('Failed to fetch image from emulator');
  }
}

/**
 * Process an image using GPT-4 Vision to extract math problem
 * @param imageURL The URL of the image to process
 * @returns VisionResult with extracted problem information
 */
export async function processImage(imageURL: string): Promise<VisionResult> {
  logger.info('Processing image with Vision API', { imageURL });

  try {
    const openai = getOpenAI();

    // Check if this is a localhost URL (emulator)
    const isLocalhost = imageURL.includes('127.0.0.1') || imageURL.includes('localhost');
    let imageUrlForOpenAI = imageURL;
    let urlType: 'localhost_base64' | 'public_url' = 'public_url';

    if (isLocalhost) {
      logger.info('Localhost URL detected, converting to base64');
      imageUrlForOpenAI = await convertLocalhostToBase64(imageURL);
      urlType = 'localhost_base64';
    } else if (LOG_CONFIG.logVisionUrlType) {
      logger.info('Public URL detected, using direct URL', {
        isHttps: imageURL.startsWith('https://'),
        domain: new URL(imageURL).hostname,
      });
    }

    // Log which method is being used
    logger.info('Vision API request method', {
      urlType,
      isBase64: urlType === 'localhost_base64',
      urlPreview: urlType === 'localhost_base64' ? 'data:image/...;base64,...' : imageURL.substring(0, 100),
    });

    const response = await openai.chat.completions.create({
      model: 'gpt-4o', // GPT-4 Omni has vision capabilities
      messages: [
        {
          role: 'system',
          content: VISION_SYSTEM_PROMPT,
        },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Extract the math problem from this image and return it in the specified JSON format.',
            },
            {
              type: 'image_url',
              image_url: {
                url: imageUrlForOpenAI,
                detail: 'high', // Use high detail for better OCR accuracy
              },
            },
          ],
        },
      ],
      response_format: { type: 'json_object' },
      max_tokens: 1000,
      temperature: 0.1, // Low temperature for more consistent extraction
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from Vision API');
    }

    if (LOG_CONFIG.logVisionResponse) {
      logger.info('Vision API raw response', { content });
    }

    // Parse the JSON response
    const result = JSON.parse(content) as VisionResult;

    // Validate the result
    if (!result.text) {
      throw new Error('Vision API did not extract any text');
    }

    // Always log summary
    logger.info('Vision processing complete', {
      textLength: result.text.length,
      hasLatex: !!result.latex,
      confidence: result.confidence,
      problemType: result.problemType,
    });

    // Log detailed extraction when verbose enabled
    if (LOG_CONFIG.logVisionResponse) {
      logger.info('Vision extraction details', {
        extractedText: result.text,
        extractedLatex: result.latex || 'none',
        confidence: result.confidence,
        problemType: result.problemType || 'unknown',
      });
    }

    return result;
  } catch (error) {
    logger.error('Vision processing failed', { error, imageURL });

    // Check for specific error types
    if (error instanceof Error) {
      if (error.message.includes('quota')) {
        throw new Error('Vision API quota exceeded. Please try again later.');
      }
      if (error.message.includes('invalid')) {
        throw new Error('Invalid image format or URL.');
      }
    }

    throw new Error('Failed to process image. Please try again.');
  }
}

/**
 * Validate that the image URL is accessible
 * @param imageURL The URL to validate
 * @returns true if valid, false otherwise
 */
export function validateImageURL(imageURL: string): boolean {
  try {
    const url = new URL(imageURL);

    // In development/emulator mode, allow localhost URLs
    const isDevelopment = process.env.NODE_ENV !== 'production' ||
                          process.env.FUNCTIONS_EMULATOR === 'true';

    if (isDevelopment) {
      // Allow emulator storage URLs
      if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') {
        return true;
      }
    }

    // In production, require HTTPS
    if (url.protocol !== 'https:') {
      return false;
    }

    // Check that it's from Firebase Storage (or another trusted source)
    const trustedDomains = [
      'firebasestorage.googleapis.com',
      'storage.googleapis.com',
    ];
    return trustedDomains.some(domain => url.hostname.includes(domain));
  } catch {
    return false;
  }
}
