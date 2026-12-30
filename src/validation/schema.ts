import { isValidEmail } from './email.js';
import { isValidBoolean, isValidInteger, isValidNumber } from './number.js';
import { isValidArray, isValidObject } from './object.js';
import { isValidUUID } from './string.js';
import { fail, ok, singleError, type ValidationError, type ValidationResult } from './types.js';
import { isValidURL } from './url.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Composable schema descriptor capable of validating unknown values into type `T`.
 */
export interface Schema<T> {
  readonly validate: (value: unknown, field?: string) => ValidationResult<T>;
}

/**
 * Infers the TypeScript output type `T` from a `Schema<T>`.
 */
export type InferSchema<S> = S extends Schema<infer T> ? T : never;

export interface StringSchemaOptions {
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  nonEmpty?: boolean;
  email?: boolean;
  url?: boolean;
  uuid?: boolean;
}

export interface NumberSchemaOptions {
  min?: number;
  max?: number;
  integer?: boolean;
  positive?: boolean;
  negative?: boolean;
}

export interface ArraySchemaOptions {
  minLength?: number;
  maxLength?: number;
}

export interface ObjectSchemaOptions {
  strict?: boolean;
}

/**
 * Creates a schema for validating strings with optional length, pattern, email, URL, or UUID rules.
 */
export function stringSchema(options: StringSchemaOptions = {}): Schema<string> {
  return {
    validate(value: unknown, field?: string): ValidationResult<string> {
      if (typeof value !== 'string') {
        return singleError('INVALID_STRING', 'Expected a string.', field);
      }

      if (options.nonEmpty && value.trim().length === 0) {
        return singleError('REQUIRED', 'String must not be empty.', field);
      }

      const len = Array.from(value).length;
      if (options.minLength !== undefined && len < options.minLength) {
        return singleError(
          'MIN_LENGTH',
          `Must be at least ${options.minLength} characters long.`,
          field,
        );
      }

      if (options.maxLength !== undefined && len > options.maxLength) {
        return singleError(
          'MAX_LENGTH',
          `Must be at most ${options.maxLength} characters long.`,
          field,
        );
      }

      if (options.pattern) {
        if (options.pattern.global || options.pattern.sticky) {
          options.pattern.lastIndex = 0;
        }
        if (!options.pattern.test(value)) {
          return singleError('INVALID_PATTERN', 'Value does not match required pattern.', field);
        }
      }

      if (options.email && !isValidEmail(value)) {
        return singleError('INVALID_EMAIL', 'Invalid email address.', field);
      }

      if (options.url && !isValidURL(value)) {
        return singleError('INVALID_URL', 'Invalid URL.', field);
      }

      if (options.uuid && !isValidUUID(value)) {
        return singleError('INVALID_UUID', 'Invalid UUID.', field);
      }

      return ok(value);
    },
  };
}

/**
 * Creates a schema for validating finite numbers with optional bounds and integer/sign checks.
 */
export function numberSchema(options: NumberSchemaOptions = {}): Schema<number> {
  return {
    validate(value: unknown, field?: string): ValidationResult<number> {
      if (!isValidNumber(value)) {
        return singleError('INVALID_NUMBER', 'Expected a finite number.', field);
      }

      const normalized = Object.is(value, -0) ? 0 : value;

      if (options.integer && !isValidInteger(normalized)) {
        return singleError('INVALID_INTEGER', 'Expected an integer.', field);
      }

      if (options.positive && normalized <= 0) {
        return singleError('NOT_POSITIVE', 'Must be a positive number.', field);
      }

      if (options.negative && normalized >= 0) {
        return singleError('NOT_NEGATIVE', 'Must be a negative number.', field);
      }

      if (options.min !== undefined && normalized < options.min) {
        return singleError('MIN_VALUE', `Must be at least ${options.min}.`, field);
      }

      if (options.max !== undefined && normalized > options.max) {
        return singleError('MAX_VALUE', `Must be at most ${options.max}.`, field);
      }

      return ok(normalized);
    },
  };
}

/**
 * Creates a schema for validating boolean values.
 */
export function booleanSchema(): Schema<boolean> {
  return {
    validate(value: unknown, field?: string): ValidationResult<boolean> {
      if (!isValidBoolean(value)) {
        return singleError('INVALID_BOOLEAN', 'Expected a boolean.', field);
      }
      return ok(value);
    },
  };
}

/**
 * Creates a schema for validating arrays where every item matches `itemSchema`.
 */
export function arraySchema<T>(
  itemSchema: Schema<T>,
  options: ArraySchemaOptions = {},
): Schema<T[]> {
  return {
    validate(value: unknown, field?: string): ValidationResult<T[]> {
      if (!isValidArray(value)) {
        return singleError('INVALID_ARRAY', 'Expected an array.', field);
      }

      if (options.minLength !== undefined && value.length < options.minLength) {
        return singleError(
          'MIN_LENGTH',
          `Array must contain at least ${options.minLength} items.`,
          field,
        );
      }

      if (options.maxLength !== undefined && value.length > options.maxLength) {
        return singleError(
          'MAX_LENGTH',
          `Array must contain at most ${options.maxLength} items.`,
          field,
        );
      }

      const errors: ValidationError[] = [];
      const items: T[] = [];

      for (let i = 0; i < value.length; i++) {
        const itemPath = field ? `${field}[${i}]` : `[${i}]`;
        const res = itemSchema.validate(value[i], itemPath);
        if (res.success) {
          items.push(res.data);
        } else {
          errors.push(...res.errors);
        }
      }

      return errors.length > 0 ? fail(errors) : ok(items);
    },
  };
}

/**
 * Creates a schema for validating plain objects with nested property schemas.
 */
export function objectSchema<S extends Record<string, Schema<unknown>>>(
  shape: S,
  options: ObjectSchemaOptions = {},
): Schema<{ [K in keyof S]: InferSchema<S[K]> }> {
  return {
    validate(
      value: unknown,
      field?: string,
    ): ValidationResult<{ [K in keyof S]: InferSchema<S[K]> }> {
      if (!isValidObject(value)) {
        return singleError('INVALID_OBJECT', 'Expected a plain object.', field);
      }

      const errors: ValidationError[] = [];
      const output: Record<string, unknown> = {};

      for (const key of Object.keys(shape)) {
        if (DANGEROUS_KEYS.has(key)) {
          continue;
        }
        const fieldSchema = shape[key];
        if (!fieldSchema) {
          continue;
        }

        const fieldPath = field ? `${field}.${key}` : key;
        const rawVal = Object.prototype.hasOwnProperty.call(value, key) ? value[key] : undefined;
        const res = fieldSchema.validate(rawVal, fieldPath);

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
            const fieldPath = field ? `${field}.${key}` : key;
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

      return ok(output as { [K in keyof S]: InferSchema<S[K]> });
    },
  };
}

/**
 * Wraps a schema so that `undefined` values pass validation.
 */
export function optional<T>(schema: Schema<T>): Schema<T | undefined> {
  return {
    validate(value: unknown, field?: string): ValidationResult<T | undefined> {
      if (value === undefined) {
        return ok(undefined);
      }
      return schema.validate(value, field);
    },
  };
}

/**
 * Wraps a schema so that `undefined` and `null` are rejected with a `REQUIRED` error.
 */
export function required<T>(schema: Schema<T | undefined>): Schema<Exclude<T, undefined>> {
  return {
    validate(value: unknown, field?: string): ValidationResult<Exclude<T, undefined>> {
      if (value === undefined || value === null) {
        return singleError('REQUIRED', 'Value is required.', field);
      }
      return schema.validate(value, field) as ValidationResult<Exclude<T, undefined>>;
    },
  };
}

/**
 * Identity helper for defining a strongly typed schema.
 */
export function createSchema<S extends Schema<unknown>>(schema: S): S {
  return schema;
}

/**
 * Validates `value` against `schema`, returning a structured `ValidationResult<T>`.
 */
export function validateSchema<T>(
  schema: Schema<T>,
  value: unknown,
  field?: string,
): ValidationResult<T> {
  if (!schema || typeof schema.validate !== 'function') {
    throw new TypeError(
      'Expected a valid Schema object as the first argument to validateSchema().',
    );
  }
  return schema.validate(value, field);
}
