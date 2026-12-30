import { ok, singleError, type FieldValidationOptions, type ValidationResult } from './types.js';

/**
 * Checks whether `value` is a finite number (rejects `NaN`, `Infinity`, and `-Infinity`).
 */
export function isValidNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Checks whether `value` is a finite integer (`Number.isInteger`).
 */
export function isValidInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value);
}

/**
 * Checks whether `value` is a boolean.
 */
export function isValidBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

/**
 * Checks whether `value` is a valid `Date` instance (non-NaN timestamp).
 */
export function isValidDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

/**
 * Validates that `value` is a finite number (`!NaN` and `Number.isFinite`).
 */
export function validateFinite(
  value: unknown,
  options: FieldValidationOptions = {},
): ValidationResult<number> {
  const { field, message = 'Expected a finite number.' } = options;

  if (!isValidNumber(value)) {
    return singleError('INVALID_NUMBER', message, field);
  }

  return ok(Object.is(value, -0) ? 0 : value);
}

/**
 * Validates that `value` is an integer.
 */
export function validateInteger(
  value: unknown,
  options: FieldValidationOptions = {},
): ValidationResult<number> {
  const { field, message = 'Expected an integer.' } = options;

  if (!isValidInteger(value)) {
    return singleError('INVALID_INTEGER', message, field);
  }

  return ok(Object.is(value, -0) ? 0 : value);
}

/**
 * Validates that `value` is >= `min` (or > `min` when `inclusive = false`).
 */
export function validateMin(
  value: unknown,
  min: number,
  options: FieldValidationOptions & { inclusive?: boolean } = {},
): ValidationResult<number> {
  if (!isValidNumber(min)) {
    throw new RangeError('Expected min to be a finite number in validateMin().');
  }

  const { field, inclusive = true, message } = options;

  if (!isValidNumber(value)) {
    return singleError('INVALID_NUMBER', 'Expected a finite number.', field);
  }

  const valid = inclusive ? value >= min : value > min;
  if (!valid) {
    return singleError(
      'MIN_VALUE',
      message ?? (inclusive ? `Must be at least ${min}.` : `Must be greater than ${min}.`),
      field,
    );
  }

  return ok(value);
}

/**
 * Validates that `value` is <= `max` (or < `max` when `inclusive = false`).
 */
export function validateMax(
  value: unknown,
  max: number,
  options: FieldValidationOptions & { inclusive?: boolean } = {},
): ValidationResult<number> {
  if (!isValidNumber(max)) {
    throw new RangeError('Expected max to be a finite number in validateMax().');
  }

  const { field, inclusive = true, message } = options;

  if (!isValidNumber(value)) {
    return singleError('INVALID_NUMBER', 'Expected a finite number.', field);
  }

  const valid = inclusive ? value <= max : value < max;
  if (!valid) {
    return singleError(
      'MAX_VALUE',
      message ?? (inclusive ? `Must be at most ${max}.` : `Must be less than ${max}.`),
      field,
    );
  }

  return ok(value);
}

/**
 * Validates that `value` is within `[min, max]` (or `(min, max)` when `inclusive = false`).
 */
export function validateRange(
  value: unknown,
  min: number,
  max: number,
  options: FieldValidationOptions & { inclusive?: boolean } = {},
): ValidationResult<number> {
  if (!isValidNumber(min) || !isValidNumber(max) || min > max) {
    throw new RangeError('Expected finite bounds with min <= max in validateRange().');
  }

  const { field, inclusive = true, message } = options;

  if (!isValidNumber(value)) {
    return singleError('INVALID_NUMBER', 'Expected a finite number.', field);
  }

  const valid = inclusive ? value >= min && value <= max : value > min && value < max;
  if (!valid) {
    return singleError('OUT_OF_RANGE', message ?? `Must be between ${min} and ${max}.`, field);
  }

  return ok(value);
}

/**
 * Validates that `value` is a positive finite number (`> 0`, or `>= 0` when `allowZero = true`).
 */
export function validatePositive(
  value: unknown,
  options: FieldValidationOptions & { allowZero?: boolean } = {},
): ValidationResult<number> {
  const { field, allowZero = false, message } = options;

  if (!isValidNumber(value)) {
    return singleError('INVALID_NUMBER', 'Expected a finite number.', field);
  }

  const normalized = Object.is(value, -0) ? 0 : value;
  const valid = allowZero ? normalized >= 0 : normalized > 0;
  if (!valid) {
    return singleError(
      'NOT_POSITIVE',
      message ?? (allowZero ? 'Must be zero or positive.' : 'Must be a positive number.'),
      field,
    );
  }

  return ok(normalized);
}

/**
 * Validates that `value` is a negative finite number (`< 0`, or `<= 0` when `allowZero = true`).
 */
export function validateNegative(
  value: unknown,
  options: FieldValidationOptions & { allowZero?: boolean } = {},
): ValidationResult<number> {
  const { field, allowZero = false, message } = options;

  if (!isValidNumber(value)) {
    return singleError('INVALID_NUMBER', 'Expected a finite number.', field);
  }

  const normalized = Object.is(value, -0) ? 0 : value;
  const valid = allowZero ? normalized <= 0 : normalized < 0;
  if (!valid) {
    return singleError(
      'NOT_NEGATIVE',
      message ?? (allowZero ? 'Must be zero or negative.' : 'Must be a negative number.'),
      field,
    );
  }

  return ok(normalized);
}
