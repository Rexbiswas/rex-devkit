# Number Utilities (`@rexbiswas/devkit/core`)

Strict, finite-validated numeric and localization helpers.

---

## `clamp(value, min, max)`

Clamps `value` to `[min, max]`.

- **Import:** `import { clamp } from '@rexbiswas/devkit';`
- **Parameters:** `value: number`, `min: number`, `max: number`
- **Return Type:** `number`
- **Edge Cases / Errors:** Throws `RangeError` if any argument is `NaN`/`Infinity` or `min > max`.

```ts
import { clamp } from '@rexbiswas/devkit';

clamp(15, 0, 10); // 10
```

---

## `round(value, precision?)`

Rounds `value` half-up to `precision` decimal places (default `0`, `0..15`), normalizing `-0` to `0` and mitigating floating-point artifacts (`round(1.005, 2) === 1.01`).

- **Import:** `import { round } from '@rexbiswas/devkit';`
- **Parameters:** `value: number`, `precision?: number`
- **Return Type:** `number`
- **Edge Cases / Errors:** Throws `RangeError` for non-finite `value` or invalid `precision`.

```ts
import { round } from '@rexbiswas/devkit';

round(1.005, 2); // 1.01
```

---

## `randomNumber(min, max, integer?)`

Generates a pseudo-random float in `[min, max)` or integer in `[min, max]` when `integer = true`. Uses `Math.random()` (not cryptographically secure).

- **Import:** `import { randomNumber } from '@rexbiswas/devkit';`
- **Parameters:** `min: number`, `max: number`, `integer?: boolean`
- **Return Type:** `number`
- **Edge Cases / Errors:** Throws `RangeError` if bounds are non-finite, `min > max`, or no integer exists in range.

```ts
import { randomNumber } from '@rexbiswas/devkit';

randomNumber(1, 6, true);
```

---

## `percentage(part, total, precision?)`

Computes `(part / total) * 100` rounded to `precision` decimal places (default `2`).

- **Import:** `import { percentage } from '@rexbiswas/devkit';`
- **Parameters:** `part: number`, `total: number`, `precision?: number`
- **Return Type:** `number`
- **Edge Cases / Errors:** Throws `RangeError` if inputs are non-finite or `total === 0`.

```ts
import { percentage } from '@rexbiswas/devkit';

percentage(1, 3, 2); // 33.33
```

---

## `sum(numbers)`

Computes the sum of an array of finite numbers (`0` for empty array).

- **Import:** `import { sum } from '@rexbiswas/devkit';`
- **Parameters:** `numbers: readonly number[]`
- **Return Type:** `number`
- **Edge Cases / Errors:** Throws `TypeError` for non-array input; `RangeError` for `NaN`/`Infinity`.

```ts
import { sum } from '@rexbiswas/devkit';

sum([1, 2, 3]); // 6
```

---

## `average(numbers)`

Computes the arithmetic mean of a non-empty array of finite numbers.

- **Import:** `import { average } from '@rexbiswas/devkit';`
- **Parameters:** `numbers: readonly number[]`
- **Return Type:** `number`
- **Edge Cases / Errors:** Throws `RangeError` for empty array or `NaN`/`Infinity`.

```ts
import { average } from '@rexbiswas/devkit';

average([2, 4, 6]); // 4
```

---

## `min(numbers)` / `max(numbers)`

Returns the minimum or maximum value in a non-empty array of finite numbers.

- **Import:** `import { min, max } from '@rexbiswas/devkit';`
- **Parameters:** `numbers: readonly number[]`
- **Return Type:** `number`
- **Edge Cases / Errors:** Throws `RangeError` for empty array or `NaN`/`Infinity`.

```ts
import { min, max } from '@rexbiswas/devkit';

min([3, 1, 5]); // 1
max([3, 1, 5]); // 5
```

---

## `formatNumber(value, options?)`

Formats a finite number using `Intl.NumberFormat` (default locale `'en-US'`).

- **Import:** `import { formatNumber } from '@rexbiswas/devkit';`
- **Parameters:** `value: number`, `options?: FormatNumberOptions`
- **Return Type:** `string`
- **Edge Cases / Errors:** Throws `RangeError` for non-finite `value`.

```ts
import { formatNumber } from '@rexbiswas/devkit';

formatNumber(1234567.89); // '1,234,567.89'
```

---

## `formatCurrency(value, currency, options?)`

Formats a finite number as a localized currency string using `Intl.NumberFormat`.

- **Import:** `import { formatCurrency } from '@rexbiswas/devkit';`
- **Parameters:** `value: number`, `currency: string`, `options?: FormatCurrencyOptions`
- **Return Type:** `string`
- **Edge Cases / Errors:** Throws `RangeError` for non-finite `value` and `TypeError` for empty `currency`.

```ts
import { formatCurrency } from '@rexbiswas/devkit';

formatCurrency(99.5, 'USD'); // '$99.50'
```
