import { describe, expect, it } from 'vitest';
import {
  VALIDATION_MODULE_NAME,
  arraySchema,
  booleanSchema,
  createSchema,
  isValidArray,
  isValidBoolean,
  isValidDate,
  isValidEmail,
  isValidInteger,
  isValidJSON,
  isValidNumber,
  isValidObject,
  isValidString,
  isValidURL,
  isValidUUID,
  numberSchema,
  objectSchema,
  optional,
  required,
  stringSchema,
  validateAlphanumeric,
  validateEmail,
  validateFinite,
  validateInteger,
  validateMax,
  validateMaxLength,
  validateMin,
  validateMinLength,
  validateNegative,
  validateObject,
  validateObjectShape,
  validateOptionalKeys,
  validatePattern,
  validatePhone,
  validatePositive,
  validateRange,
  validateRequired,
  validateRequiredKeys,
  validateSchema,
  validateURL,
  type InferSchema,
} from '../../../src/validation/index.js';

describe('validation module', () => {
  it('exports the validation module identifier', () => {
    expect(VALIDATION_MODULE_NAME).toBe('@rexbiswas/devkit/validation');
  });

  describe('email & URL validation', () => {
    it('validates practical emails and rejects malformed ones', () => {
      expect(isValidEmail('rex@example.com')).toBe(true);
      expect(isValidEmail('user.name+tag@sub.domain.co.uk')).toBe(true);
      expect(isValidEmail('josé@example.org')).toBe(true);

      expect(isValidEmail('invalid')).toBe(false);
      expect(isValidEmail('a..b@example.com')).toBe(false);
      expect(isValidEmail('rex@localhost')).toBe(false);
      expect(isValidEmail(' rex@example.com')).toBe(false);
      expect(isValidEmail(null)).toBe(false);

      expect(validateEmail('rex@example.com', { field: 'email' })).toEqual({
        success: true,
        data: 'rex@example.com',
        errors: [],
      });
      expect(validateEmail('bad', { field: 'email' })).toEqual({
        success: false,
        errors: [{ field: 'email', code: 'INVALID_EMAIL', message: 'Invalid email address.' }],
      });
    });

    it('validates URLs with safe default protocols and rejects unsafe schemes', () => {
      expect(isValidURL('https://example.com/path?x=1')).toBe(true);
      expect(isValidURL('http://localhost:3000')).toBe(true);
      expect(isValidURL('javascript:alert(1)')).toBe(false);
      expect(isValidURL('ftp://files.example.com')).toBe(false);
      expect(isValidURL('ftp://files.example.com', { protocols: ['ftp:'] })).toBe(true);
      expect(isValidURL('not a url')).toBe(false);
      expect(isValidURL(undefined)).toBe(false);

      expect(validateURL('https://rexbiswas.dev').success).toBe(true);
      expect(validateURL('javascript:void(0)', { field: 'website' }).success).toBe(false);
    });
  });

  describe('primitive & string validation', () => {
    it('checks primitive type guards accurately', () => {
      expect(isValidString('hi')).toBe(true);
      expect(isValidString('', { allowEmpty: false })).toBe(false);
      expect(isValidString('   ', { allowEmpty: false })).toBe(false);
      expect(isValidString(123)).toBe(false);

      expect(isValidUUID('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
      expect(isValidUUID('550e8400-e29b-41d4-a716-446655440000', 4)).toBe(true);
      expect(isValidUUID('550e8400-e29b-11d4-a716-446655440000', 4)).toBe(false);
      expect(isValidUUID('not-a-uuid')).toBe(false);

      expect(isValidJSON('{"ok":true}')).toBe(true);
      expect(isValidJSON('{bad}')).toBe(false);
      expect(isValidJSON('')).toBe(false);

      expect(isValidNumber(42)).toBe(true);
      expect(isValidNumber(Number.NaN)).toBe(false);
      expect(isValidNumber(Infinity)).toBe(false);

      expect(isValidInteger(42)).toBe(true);
      expect(isValidInteger(42.5)).toBe(false);
      expect(isValidBoolean(false)).toBe(true);
      expect(isValidBoolean('true')).toBe(false);
      expect(isValidDate(new Date())).toBe(true);
      expect(isValidDate(new Date('invalid'))).toBe(false);
      expect(isValidArray([1, 2])).toBe(true);
      expect(isValidArray('[]')).toBe(false);
      expect(isValidObject({ a: 1 })).toBe(true);
      expect(isValidObject(null)).toBe(false);
      expect(isValidObject([])).toBe(false);
      expect(isValidObject(new Date())).toBe(false);
    });

    it('validates required, Unicode lengths, patterns, alphanumeric, and phone', () => {
      expect(validateRequired('ok').success).toBe(true);
      expect(validateRequired(null).success).toBe(false);
      expect(validateRequired('   ').success).toBe(false);

      expect(validateMinLength('🚀🔥', 2).success).toBe(true);
      expect(validateMinLength('🚀', 2).success).toBe(false);
      expect(validateMaxLength('🚀🔥', 2).success).toBe(true);
      expect(validateMaxLength('🚀🔥✨', 2).success).toBe(false);

      expect(validatePattern('abc123', /^[a-z]+\d+$/g).success).toBe(true);
      expect(validatePattern('abc123', /^[a-z]+\d+$/g).success).toBe(true);
      expect(validatePattern('!!!', /^[a-z]+$/).success).toBe(false);

      expect(validateAlphanumeric('Rex123').success).toBe(true);
      expect(validateAlphanumeric('Rex 123', { allowSpaces: true }).success).toBe(true);
      expect(validateAlphanumeric('Rex-123').success).toBe(false);

      expect(validatePhone('+1 (555) 123-4567').success).toBe(true);
      expect(validatePhone('123').success).toBe(false);
    });
  });

  describe('number validation', () => {
    it('validates min, max, range, positive, negative, integer, finite, and -0', () => {
      expect(validateMin(10, 10).success).toBe(true);
      expect(validateMin(10, 10, { inclusive: false }).success).toBe(false);
      expect(validateMax(10, 10).success).toBe(true);
      expect(validateMax(10, 10, { inclusive: false }).success).toBe(false);
      expect(validateRange(5, 1, 10).success).toBe(true);
      expect(validateRange(1, 1, 10, { inclusive: false }).success).toBe(false);

      expect(validatePositive(1).success).toBe(true);
      expect(validatePositive(0).success).toBe(false);
      expect(validatePositive(0, { allowZero: true }).success).toBe(true);
      expect(validateNegative(-1).success).toBe(true);
      expect(validateNegative(0, { allowZero: true }).success).toBe(true);
      expect(validateNegative(1).success).toBe(false);

      expect(validateInteger(5).success).toBe(true);
      expect(validateInteger(5.5).success).toBe(false);

      const negZeroRes = validateFinite(-0);
      expect(negZeroRes.success).toBe(true);
      if (negZeroRes.success) {
        expect(Object.is(negZeroRes.data, 0)).toBe(true);
      }
      expect(validateFinite(Number.NaN).success).toBe(false);
      expect(validateFinite(Infinity).success).toBe(false);
    });
  });

  describe('object validation', () => {
    it('validates plain objects, required/optional keys, and object shapes without mutating', () => {
      const input = { name: 'Rex', age: 25, nested: { city: 'Kolkata' } };
      expect(validateObject(input).success).toBe(true);
      expect(validateObject(null).success).toBe(false);

      expect(validateRequiredKeys(input, ['name', 'age']).success).toBe(true);
      expect(validateRequiredKeys(input, ['name', 'missing']).success).toBe(false);

      expect(validateOptionalKeys({ a: 1 }, ['a', 'b']).success).toBe(true);
      expect(validateOptionalKeys({ a: 1, c: 2 }, ['a', 'b']).success).toBe(false);

      const res = validateObjectShape(
        input,
        {
          name: (v, f) => validateMinLength(v, 2, { field: f }),
          age: (v, f) => validateRange(v, 18, 120, { field: f }),
        },
        { strict: true },
      );
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.errors[0]?.code).toBe('UNKNOWN_KEY');
      }
    });
  });

  describe('schema validation & type inference', () => {
    it('validates nested schemas with required, optional, arrays, and infers types', () => {
      const userSchema = createSchema(
        objectSchema(
          {
            id: stringSchema({ uuid: true }),
            email: stringSchema({ email: true }),
            age: optional(numberSchema({ integer: true, min: 18 })),
            active: required(booleanSchema()),
            tags: arraySchema(stringSchema({ nonEmpty: true }), { minLength: 1 }),
          },
          { strict: true },
        ),
      );

      type User = InferSchema<typeof userSchema>;

      const validPayload = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        email: 'rex@example.com',
        active: true,
        tags: ['ts', 'devkit'],
      };

      const validResult = validateSchema(userSchema, validPayload);
      expect(validResult.success).toBe(true);
      if (validResult.success) {
        const typedUser: User = validResult.data;
        expect(typedUser.email).toBe('rex@example.com');
        expect(typedUser.age).toBeUndefined();
      }

      const invalidResult = validateSchema(userSchema, {
        id: 'bad-uuid',
        email: 'not-an-email',
        age: 12,
        active: null,
        tags: [''],
        extra: 1,
      });

      expect(invalidResult.success).toBe(false);
      if (!invalidResult.success) {
        expect(invalidResult.errors.map((e) => e.field)).toEqual([
          'id',
          'email',
          'age',
          'active',
          'tags[0]',
          'extra',
        ]);
      }
    });
  });
});
