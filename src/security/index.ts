/**
 * Identifier for the Rex DevKit security module.
 */
export const SECURITY_MODULE_NAME = '@rexbiswas/devkit/security' as const;

export type {
  NormalizeInputOptions,
  SanitizeStringOptions,
  UnicodeNormalizationForm,
} from './types.js';
export { normalizeInput, sanitizeHTMLText, sanitizeString, stripHTMLTags } from './sanitize.js';
export { escapeHTML } from '../core/string/escapeHTML.js';
export { constantTimeCompare, safeCompare } from './comparison.js';
export {
  secureRandomBytes,
  secureRandomInt,
  secureRandomString,
  secureRandomUUID,
} from './random.js';
export { decodeBase64, decodeBase64URL, encodeBase64, encodeBase64URL } from './encoding.js';
