/**
 * Structured validation error describing a single validation failure.
 */
export interface ValidationError {
  field?: string;
  message: string;
  code: string;
}

/**
 * Discriminated union representing the outcome of a validation check.
 */
export type ValidationResult<T> =
  | {
      success: true;
      data: T;
      errors: [];
    }
  | {
      success: false;
      data?: never;
      errors: ValidationError[];
    };

/**
 * Function signature for composable validators.
 */
export type Validator<T> = (value: unknown, field?: string) => ValidationResult<T>;

export interface FieldValidationOptions {
  field?: string;
  message?: string;
}

export function ok<T>(data: T): ValidationResult<T> {
  return {
    success: true,
    data,
    errors: [],
  };
}

export function fail<T = never>(errors: ValidationError[]): ValidationResult<T> {
  return {
    success: false,
    errors,
  };
}

export function singleError<T = never>(
  code: string,
  message: string,
  field?: string,
): ValidationResult<T> {
  const err: ValidationError = field !== undefined ? { field, message, code } : { message, code };
  return fail([err]);
}
