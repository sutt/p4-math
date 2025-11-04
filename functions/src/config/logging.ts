/**
 * Logging Configuration
 * Centralized control for verbose logging
 */

/**
 * Enable detailed logging for debugging
 * Set to false in production to reduce log volume and costs
 */
export const ENABLE_VERBOSE_LOGGING = process.env.ENABLE_VERBOSE_LOGGING === 'true';

/**
 * Log levels based on environment
 */
export const LOG_CONFIG = {
  // Vision API logging
  logVisionUrlType: ENABLE_VERBOSE_LOGGING,
  logVisionBase64Size: ENABLE_VERBOSE_LOGGING,
  logVisionResponse: ENABLE_VERBOSE_LOGGING,

  // OpenAI API key logging (sanitized)
  logOpenAIKeyStatus: ENABLE_VERBOSE_LOGGING,

  // Chat request details
  logChatRequestDetails: ENABLE_VERBOSE_LOGGING,
  logConversationHistory: ENABLE_VERBOSE_LOGGING,

  // Socratic engine details
  logSocraticPrompts: ENABLE_VERBOSE_LOGGING,
} as const;

/**
 * Sanitize sensitive data for logging
 */
export function sanitizeApiKey(key: string | undefined): string {
  if (!key) return 'MISSING';
  if (key.length < 10) return 'INVALID_LENGTH';
  return `${key.substring(0, 7)}...${key.substring(key.length - 4)}`;
}
