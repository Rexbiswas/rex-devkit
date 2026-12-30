import {
  fail,
  ok,
  singleError,
  type FieldValidationOptions,
  type ValidationError,
  type ValidationResult,
  type Validator,
} from './types.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Checks whether `value` is an array.
 */
export function isValidArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

/**
 * Checks whether `value` is a plain object (excluding `null`, arrays, `Date`, `RegExp`, etc.).
 */
export function isValidObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * Validates that `value` is a plain object.
 */
export function validateObject(
  value: unknown,
  options: FieldValidationOptions = {},
): ValidationResult<Record<string, unknown>> {
  const { field, message = 'Expected a plain object.' } = options;

  if (!isValidObject(value)) {
    return singleError('INVALID_OBJECT', message, field);
  }

  return ok(value);
}

/**
 * Validates that `value` is a plain object containing all specified `keys` (with non-`undefined` values).
 */
export function validateRequiredKeys<K extends string>(
  value: unknown,
  keys: readonly K[],
  options: { field?: string } = {},
): ValidationResult<Record<string, unknown>> {
  if (!Array.isArray(keys)) {
    throw new TypeError('Expected an array of keys in validateRequiredKeys().');
  }

  if (!isValidObject(value)) {
    return singleError('INVALID_OBJECT', 'Expected a plain object.', options.field);
  }

  const errors: ValidationError[] = [];
  for (const key of keys) {
    if (DANGEROUS_KEYS.has(key)) {
      continue;
    }
    const path = options.field ? `${options.field}.${key}` : key;
    if (!Object.prototype.hasOwnProperty.call(value, key) || value[key] === undefined) {
      errors.push({
        field: path,
        code: 'REQUIRED_KEY',
        message: `Missing required property "${key}".`,
      });
    }
  }

  return errors.length > 0 ? fail(errors) : ok(value);
}

/**
 * Validates that all own keys present on `value` are included in `allowedKeys`.
 */
export function validateOptionalKeys(
  value: unknown,
  allowedKeys: readonly string[],
  options: { field?: string } = {},
): ValidationResult<Record<string, unknown>> {
  if (!Array.isArray(allowedKeys)) {
    throw new TypeError('Expected an array of allowedKeys in validateOptionalKeys().');
  }

  if (!isValidObject(value)) {
    return singleError('INVALID_OBJECT', 'Expected a plain object.', options.field);
  }

  const allowed = new Set(allowedKeys);
  const errors: ValidationError[] = [];

  for (const key of Object.keys(value)) {
    if (!allowed.has(key)) {
      const path = options.field ? `${options.field}.${key}` : key;
      errors.push({
        field: path,
        code: 'UNKNOWN_KEY',
        message: `Unexpected property "${key}".`,
      });
    }
  }

  return errors.length > 0 ? fail(errors) : ok(value);
}

/**
 * Validates a plain object against a flat or nested `shape` of `Validator` functions
 * without mutating the input object.
 */
export function validateObjectShape<S extends Record<string, Validator<unknown>>>(
  value: unknown,
  shape: S,
  options: { field?: string; strict?: boolean } = {},
): ValidationResult<{ [K in keyof S]: S[K] extends Validator<infer T> ? T : never }> {
  if (!isValidObject(shape)) {
    throw new TypeError('Expected a plain object shape in validateObjectShape().');
  }

  if (!isValidObject(value)) {
    return singleError('INVALID_OBJECT', 'Expected a plain object.', options.field);
  }

  const errors: ValidationError[] = [];
  const output: Record<string, unknown> = {};

  for (const key of Object.keys(shape)) {
    if (DANGEROUS_KEYS.has(key)) {
      continue;
    }
    const validator = shape[key];
    if (typeof validator !== 'function') {
      throw new TypeError(`Expected validator for key "${key}" to be a function.`);
    }

    const fieldPath = options.field ? `${options.field}.${key}` : key;
    const rawVal = Object.prototype.hasOwnProperty.call(value, key) ? value[key] : undefined;
    const res = validator(rawVal, fieldPath);

    if (res.success) {
      if (res.data !== undefined) {
        Object.defineProperty(output, key, {
          value: res.data,
          writable: true,
          enumerable: true,
          configurable: true,
        });
      }
    } else {
      errors.push(...res.errors);
    }
  }

  if (options.strict) {
    const allowed = new Set(Object.keys(shape));
    for (const key of Object.keys(value)) {
      if (!allowed.has(key)) {
        const fieldPath = options.field ? `${options.field}.${key}` : key;
        errors.push({
          field: fieldPath,
          code: 'UNKNOWN_KEY',
          message: `Unexpected property "${key}".`,
        });
      }
    }
  }

  if (errors.length > 0) {
    return fail(errors);
  }

  return ok(output as { [K in keyof S]: S[K] extends Validator<infer T> ? T : never });
}
