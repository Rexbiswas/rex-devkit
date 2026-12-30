import { ok, singleError, type FieldValidationOptions, type ValidationResult } from './types.js';

const UUID_ANY_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Checks whether `value` is a string (optionally requiring non-empty content).
 */
export function isValidString(
  value: unknown,
  options: { allowEmpty?: boolean } = {},
): value is string {
  if (typeof value !== 'string') {
    return false;
  }
  if (options.allowEmpty === false && value.trim().length === 0) {
    return false;
  }
  return true;
}

/**
 * Checks whether `value` is a valid UUID string (versions 1–8, or a specific version).
 */
export function isValidUUID(
  value: unknown,
  version?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8,
): value is string {
  if (typeof value !== 'string') {
    return false;
  }
  if (version === undefined) {
    return UUID_ANY_RE.test(value);
  }
  const versionRe = new RegExp(
    `^[0-9a-f]{8}-[0-9a-f]{4}-${version}[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`,
    'i',
  );
  return versionRe.test(value);
}

/**
 * Checks whether `value` is a valid JSON string.
 */
export function isValidJSON(value: unknown): value is string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return false;
  }
  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validates that a value is present (not `null`, `undefined`, or an empty/whitespace-only string).
 */
export function validateRequired<T>(
  value: T,
  options: FieldValidationOptions & { trim?: boolean } = {},
): ValidationResult<NonNullable<T>> {
  const { field, message = 'Value is required.', trim = true } = options;

  if (value === null || value === undefined) {
    return singleError('REQUIRED', message, field);
  }

  if (typeof value === 'string') {
    const check = trim ? value.trim() : value;
    if (check.length === 0) {
      return singleError('REQUIRED', message, field);
    }
  }

  return ok(value as NonNullable<T>);
}

/**
 * Validates that `value` is a string with at least `min` Unicode code points.
 */
export function validateMinLength(
  value: unknown,
  min: number,
  options: FieldValidationOptions = {},
): ValidationResult<string> {
  if (!Number.isInteger(min) || min < 0) {
    throw new RangeError('Expected min to be a non-negative integer in validateMinLength().');
  }

  const { field, message = `Must be at least ${min} characters long.` } = options;

  if (typeof value !== 'string') {
    return singleError('INVALID_TYPE', 'Expected a string.', field);
  }

  if (Array.from(value).length < min) {
    return singleError('MIN_LENGTH', message, field);
  }

  return ok(value);
}

/**
 * Validates that `value` is a string with at most `max` Unicode code points.
 */
export function validateMaxLength(
  value: unknown,
  max: number,
  options: FieldValidationOptions = {},
): ValidationResult<string> {
  if (!Number.isInteger(max) || max < 0) {
    throw new RangeError('Expected max to be a non-negative integer in validateMaxLength().');
  }

  const { field, message = `Must be at most ${max} characters long.` } = options;

  if (typeof value !== 'string') {
    return singleError('INVALID_TYPE', 'Expected a string.', field);
  }

  if (Array.from(value).length > max) {
    return singleError('MAX_LENGTH', message, field);
  }

  return ok(value);
}

/**
 * Validates that `value` is a string matching `pattern`.
 */
export function validatePattern(
  value: unknown,
  pattern: RegExp,
  options: FieldValidationOptions & { code?: string } = {},
): ValidationResult<string> {
  if (!(pattern instanceof RegExp)) {
    throw new TypeError('Expected a RegExp as the second argument to validatePattern().');
  }

  const {
    field,
    message = 'Value does not match the required pattern.',
    code = 'INVALID_PATTERN',
  } = options;

  if (typeof value !== 'string') {
    return singleError('INVALID_TYPE', 'Expected a string.', field);
  }

  if (pattern.global || pattern.sticky) {
    pattern.lastIndex = 0;
  }

  if (!pattern.test(value)) {
    return singleError(code, message, field);
  }

  return ok(value);
}

/**
 * Validates that `value` is a non-empty alphanumeric string (optionally allowing spaces).
 */
export function validateAlphanumeric(
  value: unknown,
  options: FieldValidationOptions & { allowSpaces?: boolean } = {},
): ValidationResult<string> {
  const {
    field,
    allowSpaces = false,
    message = allowSpaces
      ? 'Must contain only letters, numbers, and spaces.'
      : 'Must contain only letters and numbers.',
  } = options;

  if (typeof value !== 'string' || value.length === 0) {
    return singleError('INVALID_ALPHANUMERIC', message, field);
  }

  const re = allowSpaces ? /^[\p{L}\p{N} ]+$/u : /^[\p{L}\p{N}]+$/u;
  if (!re.test(value)) {
    return singleError('INVALID_ALPHANUMERIC', message, field);
  }

  return ok(value);
}

/**
 * Validates a practical international/E.164-style phone number (7–15 digits, optional leading `+`).
 */
export function validatePhone(
  value: unknown,
  options: FieldValidationOptions = {},
): ValidationResult<string> {
  const { field, message = 'Invalid phone number.' } = options;

  if (typeof value !== 'string' || value.trim().length === 0) {
    return singleError('INVALID_PHONE', message, field);
  }

  const trimmed = value.trim();
  if (!/^\+?[\d\s\-()]+$/.test(trimmed)) {
    return singleError('INVALID_PHONE', message, field);
  }

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    return singleError('INVALID_PHONE', message, field);
  }

  return ok(value);
}
