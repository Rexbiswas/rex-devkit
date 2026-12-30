import assert from 'node:assert/strict';
import {
  escapeHTML,
  isValidEmail,
  isValidURL,
  safeCompare,
  sanitizeString,
  secureRandomUUID,
  validateMinLength,
  validateRange,
  validateSchema,
} from '../../dist/index.js';
import {
  SECURITY_MODULE_NAME,
  encodeBase64URL,
  decodeBase64URL,
} from '../../dist/security/index.js';
import { VALIDATION_MODULE_NAME, objectSchema, stringSchema } from '../../dist/validation/index.js';

assert.equal(SECURITY_MODULE_NAME, '@rexbiswas/devkit/security');
assert.equal(VALIDATION_MODULE_NAME, '@rexbiswas/devkit/validation');
assert.equal(sanitizeString('  hi\u0000  '), 'hi');
assert.equal(escapeHTML('<b>'), '&lt;b&gt;');
assert.equal(safeCompare('abc', 'abc'), true);
assert.match(secureRandomUUID(), /^[0-9a-f-]{36}$/i);
assert.equal(decodeBase64URL(encodeBase64URL('Rex 🚀')), 'Rex 🚀');
assert.equal(isValidEmail('rex@example.com'), true);
assert.equal(isValidURL('https://rexbiswas.dev'), true);
assert.equal(validateMinLength('hello', 3).success, true);
assert.equal(validateRange(5, 1, 10).success, true);

const schema = objectSchema({ name: stringSchema({ minLength: 2 }) });
assert.equal(validateSchema(schema, { name: 'Rex' }).success, true);

console.log('Phase 3 ESM consumer verification passed.');
