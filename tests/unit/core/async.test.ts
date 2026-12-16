import { describe, expect, it, vi } from 'vitest';
import {
  TimeoutError,
  createQueue,
  debounce,
  promiseAllSettled,
  retry,
  sleep,
  throttle,
  timeout,
  withTimeout,
} from '../../../src/core/async/index.js';

describe('core/async utilities', () => {
  describe('sleep()', () => {
    it('resolves after the specified delay and supports AbortSignal', async () => {
      await expect(sleep(10)).resolves.toBeUndefined();

      const controller = new AbortController();
      const pending = sleep(5000, controller.signal);
      controller.abort();
      await expect(pending).rejects.toMatchObject({ name: 'AbortError' });

      const alreadyAborted = new AbortController();
      alreadyAborted.abort();
      await expect(sleep(10, alreadyAborted.signal)).rejects.toMatchObject({ name: 'AbortError' });
    });

    it('rejects on invalid ms', async () => {
      await expect(sleep(-1)).rejects.toThrow(RangeError);
      await expect(sleep(Number.NaN)).rejects.toThrow(RangeError);
    });
  });

  describe('debounce()', () => {
    it('debounces trailing calls and supports leading, cancel, and flush', async () => {
      vi.useFakeTimers();
      try {
        const calls: number[] = [];
        const fn = debounce((x: number) => calls.push(x), 100);

        fn(1);
        fn(2);
        fn(3);
        expect(calls).toEqual([]);
        vi.advanceTimersByTime(100);
        expect(calls).toEqual([3]);

        // Leading mode
        const leadingCalls: number[] = [];
        const leadFn = debounce((x: number) => leadingCalls.push(x), 100, {
          leading: true,
          trailing: false,
        });
        leadFn(10);
        leadFn(20);
        expect(leadingCalls).toEqual([10]);
        vi.advanceTimersByTime(100);
        expect(leadingCalls).toEqual([10]);

        // Cancel & flush
        fn(4);
        fn.cancel();
        vi.advanceTimersByTime(100);
        expect(calls).toEqual([3]);

        fn(5);
        fn.flush();
        expect(calls).toEqual([3, 5]);
      } finally {
        vi.useRealTimers();
      }
    });
  });

  describe('throttle()', () => {
    it('throttles calls with leading and trailing behavior and supports cancel', () => {
      vi.useFakeTimers();
      try {
        const calls: number[] = [];
        const fn = throttle((x: number) => calls.push(x), 100);

        fn(1);
        fn(2);
        fn(3);
        expect(calls).toEqual([1]);

        vi.advanceTimersByTime(100);
        expect(calls).toEqual([1, 3]);

        vi.advanceTimersByTime(100);
        fn(4);
        fn(5);
        fn.cancel();
        vi.advanceTimersByTime(100);
        expect(calls).toEqual([1, 3, 4]);
      } finally {
        vi.useRealTimers();
      }
    });
  });

  describe('retry()', () => {
    it('retries transient errors with exponential backoff and succeeds', async () => {
      let attempts = 0;
      const result = await retry(
        () => {
          attempts += 1;
          if (attempts < 3) {
            throw new Error('transient');
          }
          return 'ok';
        },
        { retries: 3, delayMs: 5, backoffFactor: 2 },
      );

      expect(result).toBe('ok');
      expect(attempts).toBe(3);
    });

    it('never retries non-retryable errors by default', async () => {
      let attempts = 0;
      await expect(
        retry(
          () => {
            attempts += 1;
            throw new TypeError('invalid argument');
          },
          { retries: 3, delayMs: 5 },
        ),
      ).rejects.toThrow(TypeError);
      expect(attempts).toBe(1);
    });

    it('respects AbortSignal cancellation and validates options', async () => {
      const controller = new AbortController();
      let attempts = 0;

      const promise = retry(
        () => {
          attempts += 1;
          controller.abort();
          throw new Error('fail');
        },
        { retries: 3, delayMs: 50, signal: controller.signal },
      );

      await expect(promise).rejects.toMatchObject({ name: 'AbortError' });
      expect(attempts).toBe(1);

      let nonRetryableAttempts = 0;
      await expect(
        retry(
          () => {
            nonRetryableAttempts += 1;
            throw Object.assign(new Error('fatal'), { retryable: false });
          },
          { retries: 3, delayMs: 1 },
        ),
      ).rejects.toThrow('fatal');
      expect(nonRetryableAttempts).toBe(1);

      await expect(retry('bad' as unknown as () => unknown)).rejects.toThrow(TypeError);
      await expect(retry(() => 1, { retries: -1 })).rejects.toThrow(RangeError);
      await expect(retry(() => 1, { delayMs: -1 })).rejects.toThrow(RangeError);
      await expect(retry(() => 1, { backoffFactor: 0 })).rejects.toThrow(RangeError);
      await expect(retry(() => 1, { maxDelayMs: -1 })).rejects.toThrow(RangeError);
    });
  });

  describe('timeout() & withTimeout()', () => {
    it('rejects with TimeoutError when exceeded and resolves when fast enough', async () => {
      await expect(timeout(10, 'Timed out!')).rejects.toBeInstanceOf(TimeoutError);

      const controller = new AbortController();
      const pendingTimeout = timeout(500, 'Aborted timeout', controller.signal);
      controller.abort();
      await expect(pendingTimeout).rejects.toMatchObject({ name: 'AbortError' });

      await expect(withTimeout(Promise.resolve(42), 100)).resolves.toBe(42);
      await expect(withTimeout(() => Promise.resolve('fn'), 100)).resolves.toBe('fn');
      await expect(withTimeout(sleep(100), 10)).rejects.toBeInstanceOf(TimeoutError);

      const wtController = new AbortController();
      const wtPromise = withTimeout(sleep(500), 1000, { signal: wtController.signal });
      wtController.abort();
      await expect(wtPromise).rejects.toMatchObject({ name: 'AbortError' });
    });
  });

  describe('promiseAllSettled()', () => {
    it('returns fulfilled and rejected outcomes with inferred types', async () => {
      const results = await promiseAllSettled([
        Promise.resolve('a'),
        Promise.reject(new Error('boom')),
      ]);

      expect(results[0]).toEqual({ status: 'fulfilled', value: 'a' });
      expect(results[1]?.status).toBe('rejected');

      await expect(promiseAllSettled('bad' as unknown as Promise<unknown>[])).rejects.toThrow(
        TypeError,
      );
    });
  });

  describe('createQueue()', () => {
    it('enforces concurrency limit, handles errors, supports cancellation and onIdle', async () => {
      const queue = createQueue({ concurrency: 2 });
      let running = 0;
      let maxRunning = 0;

      const makeTask = (id: number, shouldFail = false) =>
        queue.add(async () => {
          running += 1;
          maxRunning = Math.max(maxRunning, running);
          await sleep(15);
          running -= 1;
          if (shouldFail) {
            throw new Error(`fail-${id}`);
          }
          return id;
        });

      const controller = new AbortController();
      const p1 = makeTask(1);
      const p2 = makeTask(2, true);
      const p3 = makeTask(3);
      const p4 = queue.add(async () => 4, { signal: controller.signal });
      const p4Assertion = expect(p4).rejects.toMatchObject({ name: 'AbortError' });
      controller.abort();

      await expect(p1).resolves.toBe(1);
      await expect(p2).rejects.toThrow('fail-2');
      await expect(p3).resolves.toBe(3);
      await p4Assertion;

      await queue.onIdle();
      expect(maxRunning).toBeLessThanOrEqual(2);
      expect(queue.size).toBe(0);

      // Test clear() and invalid concurrency
      const q2 = createQueue({ concurrency: 1 });
      const first = q2.add(() => sleep(30).then(() => 'first'));
      const cleared = q2.add(() => 'second');
      const clearedAssertion = expect(cleared).rejects.toMatchObject({ name: 'AbortError' });
      expect(q2.pending).toBe(1);
      expect(q2.activeCount).toBe(1);
      q2.clear();
      await clearedAssertion;
      await expect(first).resolves.toBe('first');
      expect(() => createQueue({ concurrency: 0 })).toThrow(RangeError);
    });
  });
});
