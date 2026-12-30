import { ok, singleError, type FieldValidationOptions, type ValidationResult } from './types.js';

/**
 * Validates whether `value` is a syntactically plausible email address.
 *
 * Uses structural checks (length limits, single `@`, valid local/domain parts) rather than
 * an over-restrictive ASCII-only regex, while rejecting whitespace and malformed domains.
 */
export function isValidEmail(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }

  if (value.length < 3 || value.length > 254 || /\s/.test(value)) {
    return false;
  }

  const atIndex = value.indexOf('@');
  if (atIndex <= 0 || atIndex !== value.lastIndexOf('@')) {
    return false;
  }

  const local = value.slice(0, atIndex);
  const domain = value.slice(atIndex + 1);

  if (local.length > 64 || domain.length < 3 || domain.length > 253) {
    return false;
  }

  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return false;
  }

  if (domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) {
    return false;
  }

  const labels = domain.split('.');
  if (labels.length < 2) {
    return false;
  }

  const tld = labels[labels.length - 1] as string;
  if (tld.length < 2 || /^\d+$/.test(tld)) {
    return false;
  }

  for (const label of labels) {
    if (label.length === 0 || label.length > 63 || label.startsWith('-') || label.endsWith('-')) {
      return false;
    }
  }

  return true;
}

/**
 * Validates an email address and returns a structured `ValidationResult<string>`.
 */
export function validateEmail(
  value: unknown,
  options: FieldValidationOptions = {},
): ValidationResult<string> {
  const { field, message = 'Invalid email address.' } = options;

  if (!isValidEmail(value)) {
    return singleError('INVALID_EMAIL', message, field);
  }

  return ok(value);
}
