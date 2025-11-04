/**
 * Logging Configuration
 * Centralized control for verbose logging
 */

import * as logger from 'firebase-functions/logger';

/**
 * Enable detailed logging for debugging
 * Checks both:
 * 1. Environment variable (local): ENABLE_VERBOSE_LOGGING
 * 2. Firebase config (production): firebase functions:config:set logging.verbose="true"
 */

// FORCE VERBOSE LOGGING ON - ALWAYS
export const ENABLE_VERBOSE_LOGGING = true;

logger.info('✅ Logging FORCED ON - always verbose', {
  ENABLE_VERBOSE_LOGGING: true,
});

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
