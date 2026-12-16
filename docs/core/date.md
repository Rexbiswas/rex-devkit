# Date Utilities (`@rexbiswas/devkit/core`)

Zero-dependency date helpers built on native `Date` and `Intl` APIs.

---

## `formatDate(input, options?)`

Formats a `Date`, timestamp, or date string using `Intl.DateTimeFormat`. Uses `options.timeZone` when provided, or the runtime's local timezone by default.

- **Import:** `import { formatDate } from '@rexbiswas/devkit';`
- **Parameters:** `input: Date | number | string`, `options?: FormatDateOptions`
- **Return Type:** `string`
- **Edge Cases / Errors:** Throws `RangeError` for invalid dates.

```ts
import { formatDate } from '@rexbiswas/devkit';

formatDate('2026-07-15T12:00:00Z', { timeZone: 'UTC', dateStyle: 'medium' });
```

---

## `timeAgo(input, now?, locale?)`

Formats relative elapsed time using `Intl.RelativeTimeFormat` for both past and future dates.

- **Import:** `import { timeAgo } from '@rexbiswas/devkit';`
- **Parameters:** `input: DateInput`, `now?: DateInput`, `locale?: string`
- **Return Type:** `string`
- **Edge Cases / Errors:** Throws `RangeError` for invalid dates.

```ts
import { timeAgo } from '@rexbiswas/devkit';

timeAgo(Date.now() - 300_000); // '5 minutes ago'
```

---

## `dateDifference(from, to, unit?)`

Computes the **elapsed-time-based** difference `(to - from)` in `'milliseconds' | 'seconds' | 'minutes' | 'hours' | 'days'` (default `'days'`), truncated toward zero.

- **Import:** `import { dateDifference } from '@rexbiswas/devkit';`
- **Parameters:** `from: DateInput`, `to: DateInput`, `unit?: DateDiffUnit`
- **Return Type:** `number`
- **Edge Cases / Errors:** Throws `RangeError` for invalid dates or unsupported units.

```ts
import { dateDifference } from '@rexbiswas/devkit';

dateDifference('2026-01-01', '2026-01-04', 'days'); // 3
```

---

## `addDays(input, days, utc?)`

Returns a new `Date` with `days` calendar days added (handling leap years and DST transitions).

- **Import:** `import { addDays } from '@rexbiswas/devkit';`
- **Parameters:** `input: DateInput`, `days: number`, `utc?: boolean`
- **Return Type:** `Date`
- **Edge Cases / Errors:** Throws `RangeError` for invalid dates or non-integer `days`.

```ts
import { addDays } from '@rexbiswas/devkit';

addDays('2024-02-28T00:00:00Z', 1, true); // 2024-02-29T00:00:00.000Z
```

---

## `subtractDays(input, days, utc?)`

Returns a new `Date` with `days` calendar days subtracted.

- **Import:** `import { subtractDays } from '@rexbiswas/devkit';`
- **Parameters:** `input: DateInput`, `days: number`, `utc?: boolean`
- **Return Type:** `Date`
- **Edge Cases / Errors:** Throws `RangeError` for invalid dates or non-integer `days`.

```ts
import { subtractDays } from '@rexbiswas/devkit';

subtractDays('2024-03-01T00:00:00Z', 1, true); // 2024-02-29T00:00:00.000Z
```

---

## `isToday(input, now?, utc?)`

Checks whether `input` falls on the same calendar date as `now` (in local time by default, or UTC when `utc = true`).

- **Import:** `import { isToday } from '@rexbiswas/devkit';`
- **Parameters:** `input: DateInput`, `now?: DateInput`, `utc?: boolean`
- **Return Type:** `boolean`
- **Edge Cases / Errors:** Throws `RangeError` for invalid dates.

```ts
import { isToday } from '@rexbiswas/devkit';

isToday(new Date()); // true
```

---

## `isWeekend(input, utc?)`

Returns `true` if `input` falls on Saturday or Sunday.

- **Import:** `import { isWeekend } from '@rexbiswas/devkit';`
- **Parameters:** `input: DateInput`, `utc?: boolean`
- **Return Type:** `boolean`
- **Edge Cases / Errors:** Throws `RangeError` for invalid dates.

```ts
import { isWeekend } from '@rexbiswas/devkit';

isWeekend('2026-12-19T12:00:00Z', true); // true
```

---

## `startOfDay(input, utc?)`

Returns a new `Date` set to `00:00:00.000` in local time (or UTC when `utc = true`).

- **Import:** `import { startOfDay } from '@rexbiswas/devkit';`
- **Parameters:** `input: DateInput`, `utc?: boolean`
- **Return Type:** `Date`
- **Edge Cases / Errors:** Throws `RangeError` for invalid dates.

```ts
import { startOfDay } from '@rexbiswas/devkit';

startOfDay(new Date(), true);
```

---

## `endOfDay(input, utc?)`

Returns a new `Date` set to `23:59:59.999` in local time (or UTC when `utc = true`).

- **Import:** `import { endOfDay } from '@rexbiswas/devkit';`
- **Parameters:** `input: DateInput`, `utc?: boolean`
- **Return Type:** `Date`
- **Edge Cases / Errors:** Throws `RangeError` for invalid dates.

```ts
import { endOfDay } from '@rexbiswas/devkit';

endOfDay(new Date(), true);
```
