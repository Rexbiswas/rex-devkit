# Array Utilities (`@rexbiswas/devkit/core`)

Pure, non-mutating, TypeScript-first array helpers.

---

## `unique(array, keySelector?)`

Returns a new array containing only unique elements, preserving first-seen order. Equality uses `Set` semantics (SameValueZero) or `keySelector` when provided.

- **Import:** `import { unique } from '@rexbiswas/devkit';`
- **Parameters:** `array: readonly T[]`, `keySelector?: (item: T) => unknown`
- **Return Type:** `T[]`
- **Edge Cases / Errors:** Returns `[]` for empty arrays; throws `TypeError` if `array` is not an array or `keySelector` is not a function.

```ts
import { unique } from '@rexbiswas/devkit';

unique([1, 2, 2, 3]); // [1, 2, 3]
unique([{ id: 1 }, { id: 1 }, { id: 2 }], (u) => u.id); // [{ id: 1 }, { id: 2 }]
```

---

## `chunk(array, size)`

Splits an array into evenly sized chunks of length `size` (the final chunk may be shorter).

- **Import:** `import { chunk } from '@rexbiswas/devkit';`
- **Parameters:** `array: readonly T[]`, `size: number`
- **Return Type:** `T[][]`
- **Edge Cases / Errors:** Returns `[]` for empty arrays; throws `TypeError` for non-array input and `RangeError` if `size` is not an integer `>= 1`.

```ts
import { chunk } from '@rexbiswas/devkit';

chunk([1, 2, 3, 4, 5], 2); // [[1, 2], [3, 4], [5]]
```

---

## `groupBy(array, keySelector)`

Groups elements into a plain object keyed by `keySelector(item, index)`, preserving relative order within each group and guarding against prototype pollution.

- **Import:** `import { groupBy } from '@rexbiswas/devkit';`
- **Parameters:** `array: readonly T[]`, `keySelector: (item: T, index: number) => K`
- **Return Type:** `Record<K, T[]>`
- **Edge Cases / Errors:** Returns `{}` for empty arrays; throws `TypeError` for invalid `array` or `keySelector`.

```ts
import { groupBy } from '@rexbiswas/devkit';

groupBy(['ant', 'bat', 'bear'], (s) => s[0] ?? ''); // { a: ['ant'], b: ['bat', 'bear'] }
```

---

## `flatten(array, depth?)`

Flattens nested arrays up to `depth` levels (default `1`, supports `Infinity`).

- **Import:** `import { flatten } from '@rexbiswas/devkit';`
- **Parameters:** `array: readonly unknown[]`, `depth?: number`
- **Return Type:** `T[]`
- **Edge Cases / Errors:** `depth = 0` returns a shallow copy; throws `TypeError` for non-array input and `RangeError` for negative, `NaN`, or non-integer finite `depth`.

```ts
import { flatten } from '@rexbiswas/devkit';

flatten<number>([1, [2, [3]]], Infinity); // [1, 2, 3]
```

---

## `shuffle(array)`

Returns a new array shuffled using the Fisher-Yates (Knuth) algorithm. Not cryptographically secure.

- **Import:** `import { shuffle } from '@rexbiswas/devkit';`
- **Parameters:** `array: readonly T[]`
- **Return Type:** `T[]`
- **Edge Cases / Errors:** Returns `[]` for empty arrays; throws `TypeError` for non-array input.

```ts
import { shuffle } from '@rexbiswas/devkit';

shuffle([1, 2, 3, 4]);
```

---

## `difference(array, values)`

Returns elements from `array` not present in `values` (SameValueZero), preserving order of `array`.

- **Import:** `import { difference } from '@rexbiswas/devkit';`
- **Parameters:** `array: readonly T[]`, `values: readonly T[]`
- **Return Type:** `T[]`
- **Edge Cases / Errors:** Throws `TypeError` if either argument is not an array.

```ts
import { difference } from '@rexbiswas/devkit';

difference([1, 2, 3, 4], [2, 4]); // [1, 3]
```

---

## `intersection(array, values)`

Returns unique elements present in both `array` and `values`, preserving first-seen order from `array`.

- **Import:** `import { intersection } from '@rexbiswas/devkit';`
- **Parameters:** `array: readonly T[]`, `values: readonly T[]`
- **Return Type:** `T[]`
- **Edge Cases / Errors:** Throws `TypeError` if either argument is not an array.

```ts
import { intersection } from '@rexbiswas/devkit';

intersection([1, 2, 2, 3], [2, 3, 4]); // [2, 3]
```

---

## `compact(array)`

Removes all falsy values (`false`, `null`, `0`, `0n`, `""`, `undefined`, `NaN`).

- **Import:** `import { compact } from '@rexbiswas/devkit';`
- **Parameters:** `array: readonly T[]`
- **Return Type:** `Exclude<T, Falsy>[]`
- **Edge Cases / Errors:** Throws `TypeError` for non-array input.

```ts
import { compact } from '@rexbiswas/devkit';

compact([0, 1, false, 2, '', null, 'ok']); // [1, 2, 'ok']
```

---

## `partition(array, predicate)`

Splits an array into `[matching, nonMatching]` based on `predicate(item, index)`.

- **Import:** `import { partition } from '@rexbiswas/devkit';`
- **Parameters:** `array: readonly T[]`, `predicate: (item: T, index: number) => boolean`
- **Return Type:** `[T[], T[]]`
- **Edge Cases / Errors:** Throws `TypeError` if `array` is not an array or `predicate` is not a function.

```ts
import { partition } from '@rexbiswas/devkit';

const [evens, odds] = partition([1, 2, 3, 4], (n) => n % 2 === 0);
```

---

## `sortBy(array, selector, order?)`

Returns a new array sorted by a property key or selector function (`'asc'` or `'desc'`, default `'asc'`). `null`, `undefined`, and `NaN` sort last; `Date` values sort by timestamp.

- **Import:** `import { sortBy } from '@rexbiswas/devkit';`
- **Parameters:** `array: readonly T[]`, `selector: keyof T | ((item: T) => SortKey)`, `order?: 'asc' | 'desc'`
- **Return Type:** `T[]`
- **Edge Cases / Errors:** Throws `TypeError` for invalid `array` or `selector`, and `RangeError` for invalid `order`.

```ts
import { sortBy } from '@rexbiswas/devkit';

sortBy([{ age: 30 }, { age: 20 }], 'age'); // [{ age: 20 }, { age: 30 }]
```
