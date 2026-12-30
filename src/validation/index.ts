/**
 * Identifier for the Rex DevKit validation module.
 */
export const VALIDATION_MODULE_NAME = '@rexbiswas/devkit/validation' as const;

export type {
  FieldValidationOptions,
  ValidationError,
  ValidationResult,
  Validator,
} from './types.js';

export { isValidEmail, validateEmail } from './email.js';
export { isValidURL, validateURL, type ValidateURLOptions } from './url.js';

export {
  isValidJSON,
  isValidString,
  isValidUUID,
  validateAlphanumeric,
  validateMaxLength,
  validateMinLength,
  validatePattern,
  validatePhone,
  validateRequired,
} from './string.js';

export {
  isValidBoolean,
  isValidDate,
  isValidInteger,
  isValidNumber,
  validateFinite,
  validateInteger,
  validateMax,
  validateMin,
  validateNegative,
  validatePositive,
  validateRange,
} from './number.js';

export {
  isValidArray,
  isValidObject,
  validateObject,
  validateObjectShape,
  validateOptionalKeys,
  validateRequiredKeys,
} from './object.js';

export {
  arraySchema,
  booleanSchema,
  createSchema,
  numberSchema,
  objectSchema,
  optional,
  required,
  stringSchema,
  validateSchema,
  type ArraySchemaOptions,
  type InferSchema,
  type NumberSchemaOptions,
  type ObjectSchemaOptions,
  type Schema,
  type StringSchemaOptions,
} from './schema.js';
