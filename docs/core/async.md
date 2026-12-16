# Async Utilities (`@rexbiswas/devkit/core`)

Cancellation-aware, leak-free asynchronous control-flow helpers.

---

## `sleep(ms, signal?)`

Resolves after `ms` milliseconds, or rejects with an `AbortError` if `signal` aborts. Cleans up timers and listeners on settlement.

- **Import:** `import { sleep } from '@rexbiswas/devkit';`
- **Parameters:** `ms: number`, `signal?: AbortSignal`
- **Return Type:** `Promise<void>`
- **Edge Cases / Errors:** Rejects with `RangeError` if `ms < 0` or non-finite.

```ts
import { sleep } from '@rexbiswas/devkit';

await sleep(100);
```

---

## `debounce(fn, delayMs, options?)`

Delays invoking `fn` until `delayMs` ms have elapsed since the last call. Supports `leading` (default `false`) and `trailing` (default `true`), plus `.cancel()` and `.flush()`.

- **Import:** `import { debounce } from '@rexbiswas/devkit';`
- **Parameters:** `fn: T`, `delayMs: number`, `options?: { leading?: boolean; trailing?: boolean }`
- **Return Type:** `DebouncedFunction<T>`
- **Edge Cases / Errors:** Throws `TypeError` for non-function `fn` and `RangeError` for invalid `delayMs`.

```ts
import { debounce } from '@rexbiswas/devkit';

const search = debounce((q: string) => console.log(q), 200);
search.cancel();
```

---

## `throttle(fn, intervalMs, options?)`

Invokes `fn` at most once per `intervalMs` ms. Supports `leading` (default `true`) and `trailing` (default `true`), plus `.cancel()`.

- **Import:** `import { throttle } from '@rexbiswas/devkit';`
- **Parameters:** `fn: T`, `intervalMs: number`, `options?: { leading?: boolean; trailing?: boolean }`
- **Return Type:** `ThrottledFunction<T>`
- **Edge Cases / Errors:** Throws `TypeError` for non-function `fn` and `RangeError` for invalid `intervalMs`.

```ts
import { throttle } from '@rexbiswas/devkit';

const onScroll = throttle(() => console.log('scroll'), 100);
onScroll.cancel();
```

---

## `retry(fn, options?)`

Retries `fn(attempt)` with exponential backoff (`retries = 3`, `delayMs = 100`, `backoffFactor = 2`, `maxDelayMs = 30000`). Never retries `AbortError`, `TypeError`, `RangeError`, `SyntaxError`, `ReferenceError`, or errors with `retryable: false` unless `shouldRetry` explicitly returns `true`.

- **Import:** `import { retry } from '@rexbiswas/devkit';`
- **Parameters:** `fn: (attempt: number) => Promise<T> | T`, `options?: RetryOptions`
- **Return Type:** `Promise<T>`
- **Edge Cases / Errors:** Respects `AbortSignal` before attempts and during backoff sleeps.

```ts
import { retry } from '@rexbiswas/devkit';

const data = await retry(() => fetch('/api/data').then((r) => r.json()), {
  retries: 3,
  delayMs: 100,
});
```

---

## `timeout(ms, message?, signal?)`

Returns a promise that rejects with `TimeoutError` after `ms` ms (or `AbortError` if `signal` aborts first).

- **Import:** `import { timeout, TimeoutError } from '@rexbiswas/devkit';`
- **Parameters:** `ms: number`, `message?: string`, `signal?: AbortSignal`
- **Return Type:** `Promise<never>`
- **Edge Cases / Errors:** Rejects with `RangeError` for invalid `ms`.

```ts
import { timeout } from '@rexbiswas/devkit';

await timeout(500, 'Request timed out');
```

---

## `withTimeout(task, ms, options?)`

Races a `Promise` or factory function against a timeout of `ms` ms and cleans up the timer immediately upon settlement.

- **Import:** `import { withTimeout } from '@rexbiswas/devkit';`
- **Parameters:** `task: Promise<T> | (() => Promise<T>)`, `ms: number`, `options?: WithTimeoutOptions`
- **Return Type:** `Promise<T>`
- **Edge Cases / Errors:** Rejects with `TimeoutError` when `ms` elapses first.

```ts
import { withTimeout } from '@rexbiswas/devkit';

const result = await withTimeout(fetch('/api/health'), 2000);
```

---

## `promiseAllSettled(tasks)`

Strongly-typed wrapper around `Promise.allSettled` preserving tuple element types.

- **Import:** `import { promiseAllSettled } from '@rexbiswas/devkit';`
- **Parameters:** `tasks: T`
- **Return Type:** `Promise<{ -readonly [P in keyof T]: PromiseSettledResult<Awaited<T[P]>> }>`
- **Edge Cases / Errors:** Rejects with `TypeError` if `tasks` is not an array.

```ts
import { promiseAllSettled } from '@rexbiswas/devkit';

const outcomes = await promiseAllSettled([Promise.resolve(1), Promise.reject(new Error('fail'))]);
```

---

## `createQueue(options?)`

Creates a concurrency-limited FIFO async task queue with `.add(task, { signal })`, `.clear()`, `.onIdle()`, `.pending`, `.activeCount`, and `.size`.

- **Import:** `import { createQueue } from '@rexbiswas/devkit';`
- **Parameters:** `options?: { concurrency?: number }` (default `1`)
- **Return Type:** `TaskQueue`
- **Edge Cases / Errors:** Throws `RangeError` if `concurrency` is not an integer `>= 1`. Rejected tasks never stall remaining queued tasks.

```ts
import { createQueue } from '@rexbiswas/devkit';

const queue = createQueue({ concurrency: 2 });
const res = await queue.add(async () => 'done');
await queue.onIdle();
```
