# Rex DevKit (`@rexbiswas/devkit`)

**Rex DevKit** is an all-in-one, modular JavaScript and TypeScript developer toolkit designed with zero runtime dependencies, strict type safety, and tree-shakeable ESM/CJS entry points.

> **Status:** Security & Validation Engine implemented alongside the Core Utilities Engine. Additional modules (API toolkit, React hooks, CLI, debugging, database, UI, AI, storage, and file utilities) are scheduled for upcoming phases.

## Installation

```bash
npm install @rexbiswas/devkit
```

## Quick Start

```ts
import {
  unique,
  slugify,
  deepClone,
  clamp,
  sanitizeString,
  safeCompare,
  secureRandomUUID,
  isValidEmail,
  validateRange,
  validateSchema,
} from '@rexbiswas/devkit';

// Or import from dedicated subpath entry points:
import { chunk, retry } from '@rexbiswas/devkit/core';
import { encodeBase64URL, decodeBase64URL } from '@rexbiswas/devkit/security';
import { objectSchema, stringSchema, numberSchema } from '@rexbiswas/devkit/validation';

const items = unique([1, 2, 2, 3]); // [1, 2, 3]
const slug = slugify('Rex DevKit Engine!'); // 'rex-devkit-engine'
const clean = sanitizeString('  hello\u0000world  '); // 'helloworld'
const id = secureRandomUUID();
const valid = isValidEmail('rex@example.com'); // true
```

---

## Core Utilities (`@rexbiswas/devkit/core`)

| Module     | Functions                                                                                                                            | Documentation                                |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------- |
| **Array**  | `unique`, `chunk`, `groupBy`, `flatten`, `shuffle`, `difference`, `intersection`, `compact`, `partition`, `sortBy`                   | [docs/core/array.md](./docs/core/array.md)   |
| **String** | `capitalize`, `camelCase`, `kebabCase`, `snakeCase`, `slugify`, `truncate`, `reverse`, `wordCount`, `escapeHTML`, `removeWhitespace` | [docs/core/string.md](./docs/core/string.md) |
| **Object** | `deepClone`, `deepMerge`, `pick`, `omit`, `get`, `set`, `has`, `isEmpty`, `deepEqual`, `flattenObject`                               | [docs/core/object.md](./docs/core/object.md) |
| **Date**   | `formatDate`, `timeAgo`, `dateDifference`, `addDays`, `subtractDays`, `isToday`, `isWeekend`, `startOfDay`, `endOfDay`               | [docs/core/date.md](./docs/core/date.md)     |
| **Number** | `clamp`, `round`, `randomNumber`, `percentage`, `average`, `sum`, `min`, `max`, `formatNumber`, `formatCurrency`                     | [docs/core/number.md](./docs/core/number.md) |
| **Async**  | `sleep`, `debounce`, `throttle`, `retry`, `timeout`, `promiseAllSettled`, `withTimeout`, `createQueue`                               | [docs/core/async.md](./docs/core/async.md)   |
| **ID**     | `generateId`, `generateUUID`, `generateNanoId`, `generateShortId`                                                                    | [docs/core/id.md](./docs/core/id.md)         |

---

## Security & Validation Engine

### Security Module (`@rexbiswas/devkit/security`)

Zero-dependency, browser- and Node-compatible security helpers built on standard Web Platform APIs (`globalThis.crypto`, `TextEncoder`, `TextDecoder`).

#### 1. Input Sanitization & Normalization

- **`normalizeInput(input, options?)`** — Trims whitespace (`trim = true`), applies Unicode normalization (`form = 'NFC' | 'NFD' | 'NFKC' | 'NFKD' | false`), and optionally collapses whitespace (`collapseWhitespace`) or lowercases (`lowercase`).
- **`sanitizeString(input, options?)`** — Strips ASCII C0/DEL control characters (preserving `\t`, `\n`, `\r`), normalizes Unicode, trims, and optionally truncates by Unicode code points (`maxLength`).
- **`sanitizeHTMLText(input)`** — Strips control characters, normalizes Unicode (`NFC`), and escapes `&`, `<`, `>`, `"`, `'` via `escapeHTML`.
- **`stripHTMLTags(input)`** — Removes `<...>` tags using a linear-time parser (ReDoS-safe) for plain-text extraction.
- **`escapeHTML(str)`** — Re-exported from Core for convenience without duplication.

```ts
import {
  normalizeInput,
  sanitizeString,
  sanitizeHTMLText,
  stripHTMLTags,
} from '@rexbiswas/devkit/security';

normalizeInput('  e\u0301   test  ', { collapseWhitespace: true }); // 'é test'
sanitizeString('  hi\u0000there  ', { maxLength: 5 }); // 'hithe'
sanitizeHTMLText('<script>"xss"</script>'); // '&lt;script&gt;&quot;xss&quot;&lt;/script&gt;'
stripHTMLTags('<p>Hello <b>World</b></p>'); // 'Hello World'
```

#### 2. Safe Comparison

- **`safeCompare(a, b)`** / **`constantTimeCompare(a, b)`** — Compares `string | Uint8Array` values across `max(a.length, b.length)` iterations without early-returning on mismatches.

```ts
import { safeCompare } from '@rexbiswas/devkit/security';

safeCompare('token-a', 'token-a'); // true
safeCompare('token-a', 'token-b'); // false
```

#### 3. Secure Randomness

- **`secureRandomBytes(length)`** — Generates `Uint8Array` bytes via `crypto.getRandomValues()` (chunked in 64 KiB blocks for large lengths).
- **`secureRandomInt(min, max)`** — Generates an unbiased integer in `[min, max]` inclusive using 32-bit rejection sampling.
- **`secureRandomString(length?, alphabet?)`** — Generates a random string (default length `32`) using rejection sampling to eliminate modulo bias.
- **`secureRandomUUID()`** — Generates an RFC 4122 v4 UUID using `crypto.randomUUID()` with `crypto.getRandomValues()` fallback.

```ts
import {
  secureRandomBytes,
  secureRandomInt,
  secureRandomString,
  secureRandomUUID,
} from '@rexbiswas/devkit/security';

const bytes = secureRandomBytes(16);
const roll = secureRandomInt(1, 6);
const token = secureRandomString(32);
const uuid = secureRandomUUID();
```

#### 4. Encoding (UTF-8 Safe)

- **`encodeBase64(input)`** / **`decodeBase64(encoded)`** — Pure `Uint8Array` Base64 codec supporting full Unicode (`string | Uint8Array`). Throws on malformed Base64 or invalid UTF-8 bytes.
- **`encodeBase64URL(input)`** / **`decodeBase64URL(encoded)`** — RFC 4648 §5 URL-safe unpadded Base64URL codec.

```ts
import { encodeBase64URL, decodeBase64URL } from '@rexbiswas/devkit/security';

const encoded = encodeBase64URL('Hello, 世界 🚀');
decodeBase64URL(encoded); // 'Hello, 世界 🚀'
```

#### Security Limitations

- `escapeHTML`, `sanitizeHTMLText`, and `stripHTMLTags` are **not** complete XSS sanitizers for untrusted rich HTML, inline scripts, CSS, or `javascript:` URLs. Use a dedicated DOM sanitizer when rendering untrusted HTML.
- `safeCompare` / `constantTimeCompare` avoid early exits in JS, but JavaScript engines (JIT, GC) cannot guarantee hardware-level constant-time execution.
- Base64 and Base64URL are **encoding** formats, **not** encryption — they provide zero confidentiality or integrity.
- `secureRandom*` functions require `globalThis.crypto` and throw explicitly if unavailable (never falling back to `Math.random()`).

---

### Validation Module (`@rexbiswas/devkit/validation`)

#### Validation Result System

All `validate*` functions and schemas return a discriminated `ValidationResult<T>` without throwing for ordinary validation failures:

```ts
type ValidationError = {
  field?: string;
  message: string;
  code: string;
};

type ValidationResult<T> =
  | { success: true; data: T; errors: [] }
  | { success: false; data?: never; errors: ValidationError[] };
```

#### 1. Primitive Type Guards

- `isValidEmail(value)` — Structural email check (length limits, single `@`, valid local/domain labels, rejects whitespace).
- `isValidURL(value, options?)` — Uses standard `new URL()`, defaulting to `['http:', 'https:']` protocols.
- `isValidUUID(value, version?)` — Validates UUID v1–v8 (or a specific version).
- `isValidJSON(value)` — Validates non-empty JSON strings via `JSON.parse`.
- `isValidString(value, { allowEmpty? })`
- `isValidNumber(value)` — Finite numbers only (rejects `NaN`, `Infinity`, `-Infinity`).
- `isValidInteger(value)`
- `isValidBoolean(value)`
- `isValidDate(value)` — `Date` instances with valid non-`NaN` timestamps.
- `isValidArray(value)`
- `isValidObject(value)` — Plain objects only (excludes `null`, arrays, `Date`, `RegExp`).

#### 2. String, Number & Object Validators

- **String:** `validateRequired`, `validateMinLength` (Unicode code-point length), `validateMaxLength`, `validatePattern` (resets `lastIndex` safely), `validateAlphanumeric`, `validatePhone`, `validateEmail`, `validateURL`
- **Number:** `validateMin`, `validateMax`, `validateRange`, `validatePositive`, `validateNegative`, `validateInteger`, `validateFinite` (normalizes `-0` to `0`)
- **Object:** `validateObject`, `validateRequiredKeys`, `validateOptionalKeys`, `validateObjectShape`

#### 3. Composable Schema Engine

Build strongly typed schemas with automatic TypeScript inference via `InferSchema<S>`:

- `stringSchema(options?)` (`minLength`, `maxLength`, `pattern`, `nonEmpty`, `email`, `url`, `uuid`)
- `numberSchema(options?)` (`min`, `max`, `integer`, `positive`, `negative`)
- `booleanSchema()`
- `arraySchema(itemSchema, options?)` (`minLength`, `maxLength`)
- `objectSchema(shape, options?)` (`strict` mode rejects unknown keys)
- `optional(schema)` / `required(schema)`
- `createSchema(schema)` / `validateSchema(schema, value, field?)`

```ts
import {
  arraySchema,
  booleanSchema,
  createSchema,
  numberSchema,
  objectSchema,
  optional,
  required,
  stringSchema,
  validateSchema,
  type InferSchema,
} from '@rexbiswas/devkit/validation';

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

const result = validateSchema(userSchema, {
  id: '550e8400-e29b-41d4-a716-446655440000',
  email: 'rex@example.com',
  active: true,
  tags: ['ts', 'devkit'],
});

if (result.success) {
  const user: User = result.data;
  console.log(user.email);
} else {
  console.error(result.errors);
}
```

---

## Runtime Compatibility

- **Node.js:** `>=20.0.0` (ESM + CommonJS + TypeScript declarations, including `node10` subpath stubs).
- **Browsers:** All Core, Security, and Validation modules use standard Web Platform APIs (`globalThis.crypto`, `TextEncoder`/`TextDecoder`, `URL`, `Intl`) with zero Node-only imports.

## Feature Roadmap

Upcoming phases:

- API Toolkit, React Hooks, Developer CLI, Debugging, Database, UI, AI, Storage, and File Utilities

## Development Commands

```bash
npm install
npm run build
npm run typecheck
npm test
npm run test:coverage
npm run lint
npm run format:check
npm run check:package
npm run check:types
npm run generate:website-data
```

## License

MIT © 2026 [Rex Biswas](./LICENSE)
