import {
  isValidEmail,
  safeCompare,
  sanitizeString,
  secureRandomUUID,
  validateSchema,
} from '../../dist/index.js';
import { SECURITY_MODULE_NAME } from '../../dist/security/index.js';
import {
  VALIDATION_MODULE_NAME,
  numberSchema,
  objectSchema,
  stringSchema,
  type InferSchema,
} from '../../dist/validation/index.js';

const accountSchema = objectSchema({
  id: stringSchema({ uuid: true }),
  email: stringSchema({ email: true }),
  age: numberSchema({ integer: true, min: 18 }),
});

type Account = InferSchema<typeof accountSchema>;

const res = validateSchema(accountSchema, {
  id: secureRandomUUID(),
  email: sanitizeString('  rex@example.com  '),
  age: 25,
});

if (res.success) {
  const account: Account = res.data;
  console.log({
    security: SECURITY_MODULE_NAME,
    validation: VALIDATION_MODULE_NAME,
    validEmail: isValidEmail(account.email),
    same: safeCompare(account.email, 'rex@example.com'),
  });
}
