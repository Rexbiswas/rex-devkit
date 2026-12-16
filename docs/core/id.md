# ID Utilities (`@rexbiswas/devkit/core`)

Cryptographically secure identifier generators using the Web Crypto API (`globalThis.crypto`).

> **Collision Disclaimer:** Custom-length identifiers (`generateId`, `generateNanoId`, `generateShortId`) are probabilistic and **not** guaranteed to be universally collision-free. Collision probability increases rapidly as length decreases (birthday paradox).

---

## `generateId(length?, alphabet?)`

Generates a cryptographically random string of `length` (default `16`) using rejection sampling over `crypto.getRandomValues` to eliminate modulo bias.

- **Import:** `import { generateId } from '@rexbiswas/devkit';`
- **Parameters:** `length?: number`, `alphabet?: string` (2–256 chars)
- **Return Type:** `string`
- **Edge Cases / Errors:** Throws `RangeError` for invalid `length` or `alphabet`; throws `Error` if Web Crypto API is unavailable.

```ts
import { generateId } from '@rexbiswas/devkit';

const id = generateId(20);
```

---

## `generateUUID()`

Generates a standard RFC 4122 version 4 UUID using `crypto.randomUUID()` (falling back to `crypto.getRandomValues()`).

- **Import:** `import { generateUUID } from '@rexbiswas/devkit';`
- **Parameters:** None
- **Return Type:** `string`
- **Edge Cases / Errors:** Throws `Error` if Web Crypto API is unavailable.

```ts
import { generateUUID } from '@rexbiswas/devkit';

const uuid = generateUUID();
```

---

## `generateNanoId(size?, alphabet?)`

Generates a URL-safe NanoID-compatible identifier (default `21` characters, alphabet `A-Za-z0-9_-`).

- **Import:** `import { generateNanoId } from '@rexbiswas/devkit';`
- **Parameters:** `size?: number`, `alphabet?: string`
- **Return Type:** `string`
- **Edge Cases / Errors:** Throws `RangeError` for `size < 1` or non-integer `size`.

```ts
import { generateNanoId } from '@rexbiswas/devkit';

const nanoId = generateNanoId();
```

---

## `generateShortId(length?, alphabet?)`

Generates a compact Base58-style short identifier (default `8` characters, omitting ambiguous `0`, `O`, `I`, `l`, `1`). Suitable only where short-ID collisions are acceptable or checked against storage.

- **Import:** `import { generateShortId } from '@rexbiswas/devkit';`
- **Parameters:** `length?: number`, `alphabet?: string`
- **Return Type:** `string`
- **Edge Cases / Errors:** Throws `RangeError` for `length < 1` or non-integer `length`.

```ts
import { generateShortId } from '@rexbiswas/devkit';

const shortId = generateShortId(8);
```
