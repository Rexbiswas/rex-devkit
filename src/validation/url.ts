import { ok, singleError, type FieldValidationOptions, type ValidationResult } from './types.js';

export interface ValidateURLOptions extends FieldValidationOptions {
  /** Allowed URL protocols including trailing colon (default `['http:', 'https:']`). */
  protocols?: readonly string[];
}

const DEFAULT_PROTOCOLS = ['http:', 'https:'];

/**
 * Checks whether `value` is a valid URL using the standard WHATWG `URL` parser.
 *
 * By default only `http:` and `https:` protocols are accepted to avoid unsafe schemes
 * such as `javascript:` or `data:`. Pass `options.protocols` to customize allowed schemes.
 */
export function isValidURL(
  value: unknown,
  options: { protocols?: readonly string[] } = {},
): value is string {
  if (typeof value !== 'string' || value.length === 0 || /\s/.test(value)) {
    return false;
  }

  const protocols = options.protocols ?? DEFAULT_PROTOCOLS;

  try {
    const parsed = new URL(value);
    if (protocols.length > 0 && !protocols.includes(parsed.protocol)) {
      return false;
    }
    if (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.hostname.length === 0
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Validates a URL string and returns a structured `ValidationResult<string>`.
 */
export function validateURL(
  value: unknown,
  options: ValidateURLOptions = {},
): ValidationResult<string> {
  const { field, message = 'Invalid URL.', protocols } = options;

  if (!isValidURL(value, protocols !== undefined ? { protocols } : {})) {
    return singleError('INVALID_URL', message, field);
  }

  return ok(value);
}
