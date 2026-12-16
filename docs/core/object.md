# Object Utilities (`@rexbiswas/devkit/core`)

Immutable, prototype-pollution-safe object manipulation and comparison utilities.

---

## `deepClone(value)`

Deeply clones `value` using `structuredClone` when available (with a recursive fallback for plain objects, arrays, `Date`, `RegExp`, `Map`, `Set`, and circular references).

- **Import:** `import { deepClone } from '@rexbiswas/devkit';`
- **Parameters:** `value: T`
- **Return Type:** `T`
- **Edge Cases / Errors:** Non-cloneable values (functions, symbols, DOM nodes) throw.

```ts
import { deepClone } from '@rexbiswas/devkit';

const copy = deepClone({ user: { name: 'Rex' } });
```

---

## `deepMerge(target, ...sources)`

Deeply merges plain objects into a new object without mutating inputs. Arrays in later sources replace earlier arrays (cloned). Ignores `__proto__`, `constructor`, and `prototype`.

- **Import:** `import { deepMerge } from '@rexbiswas/devkit';`
- **Parameters:** `target: T`, `...sources: Record<string, unknown>[]`
- **Return Type:** `Record<string, unknown>`
- **Edge Cases / Errors:** Throws `TypeError` if `target` or any defined source is not a plain object.

```ts
import { deepMerge } from '@rexbiswas/devkit';

deepMerge({ a: { x: 1 } }, { a: { y: 2 } }); // { a: { x: 1, y: 2 } }
```

---

## `pick(obj, keys)`

Returns a new object containing only the specified own keys. Ignores dangerous prototype keys.

- **Import:** `import { pick } from '@rexbiswas/devkit';`
- **Parameters:** `obj: T`, `keys: readonly K[]`
- **Return Type:** `Pick<T, K>`
- **Edge Cases / Errors:** Throws `TypeError` if `obj` is not a non-null object or `keys` is not an array.

```ts
import { pick } from '@rexbiswas/devkit';

pick({ id: 1, name: 'Rex', secret: 'x' }, ['id', 'name']); // { id: 1, name: 'Rex' }
```

---

## `omit(obj, keys)`

Returns a new object excluding the specified own keys.

- **Import:** `import { omit } from '@rexbiswas/devkit';`
- **Parameters:** `obj: T`, `keys: readonly K[]`
- **Return Type:** `Omit<T, K>`
- **Edge Cases / Errors:** Throws `TypeError` if `obj` is not a non-null object or `keys` is not an array.

```ts
import { omit } from '@rexbiswas/devkit';

omit({ id: 1, secret: 'x' }, ['secret']); // { id: 1 }
```

---

## `get(obj, path, defaultValue?)`

Safely reads a nested own property using dot/bracket notation or a segment array. Blocks `__proto__`, `constructor`, and `prototype`.

- **Import:** `import { get } from '@rexbiswas/devkit';`
- **Parameters:** `obj: unknown`, `path: string | readonly (string | number)[]`, `defaultValue?: T`
- **Return Type:** `T`
- **Edge Cases / Errors:** Returns `defaultValue` when path is missing or resolves to `undefined`. Throws `TypeError` if `path` is invalid.

```ts
import { get } from '@rexbiswas/devkit';

get({ user: { name: 'Rex' } }, 'user.name'); // 'Rex'
```

---

## `set(obj, path, value)`

Returns a new cloned object with `value` set at `path` without mutating `obj`.

- **Import:** `import { set } from '@rexbiswas/devkit';`
- **Parameters:** `obj: T`, `path: string | readonly (string | number)[]`, `value: unknown`
- **Return Type:** `T`
- **Edge Cases / Errors:** Throws `Error` if `path` contains `__proto__`, `constructor`, or `prototype`; throws `RangeError` for empty path; throws `TypeError` for non-object `obj`.

```ts
import { set } from '@rexbiswas/devkit';

set({ user: { name: 'Rex' } }, 'user.role', 'admin');
```

---

## `has(obj, path)`

Returns `true` if an own nested property exists at `path`. Returns `false` for inherited or dangerous keys.

- **Import:** `import { has } from '@rexbiswas/devkit';`
- **Parameters:** `obj: unknown`, `path: string | readonly (string | number)[]`
- **Return Type:** `boolean`
- **Edge Cases / Errors:** Returns `false` for empty paths; throws `TypeError` for invalid `path`.

```ts
import { has } from '@rexbiswas/devkit';

has({ a: { b: 1 } }, 'a.b'); // true
```

---

## `isEmpty(value)`

Checks whether `value` is empty (`null`, `undefined`, empty string/array/Map/Set/plain object).

- **Import:** `import { isEmpty } from '@rexbiswas/devkit';`
- **Parameters:** `value: unknown`
- **Return Type:** `boolean`
- **Edge Cases / Errors:** Numbers and booleans return `false`.

```ts
import { isEmpty } from '@rexbiswas/devkit';

isEmpty({}); // true
```

---

## `deepEqual(a, b)`

Performs structural deep equality comparison across primitives (`NaN` equals `NaN`), `Date`, `RegExp`, `Array`, `Map`, `Set`, plain objects, and circular references.

- **Import:** `import { deepEqual } from '@rexbiswas/devkit';`
- **Parameters:** `a: unknown`, `b: unknown`
- **Return Type:** `boolean`
- **Edge Cases / Errors:** Safe against circular references.

```ts
import { deepEqual } from '@rexbiswas/devkit';

deepEqual({ a: [1, 2] }, { a: [1, 2] }); // true
```

---

## `flattenObject(obj, delimiter?)`

Flattens nested plain objects into a single-level object using `delimiter` (default `'.'`). Arrays, `null`, `Date`, and empty objects are preserved as leaf values.

- **Import:** `import { flattenObject } from '@rexbiswas/devkit';`
- **Parameters:** `obj: Record<string, unknown>`, `delimiter?: string`
- **Return Type:** `Record<string, unknown>`
- **Edge Cases / Errors:** Throws `TypeError` for non-plain object or empty `delimiter`.

```ts
import { flattenObject } from '@rexbiswas/devkit';

flattenObject({ a: { b: 1 } }); // { 'a.b': 1 }
```
