/**
 * Error thrown when an asynchronous operation exceeds its configured timeout.
 */
export class TimeoutError extends Error {
  constructor(message = 'Operation timed out.') {
    super(message);
    this.name = 'TimeoutError';
  }
}

/**
 * Returns a promise that rejects with a `TimeoutError` after `ms` milliseconds.
 *
 * If an `AbortSignal` is provided and aborts before `ms`, the timer is cleared
 * and the returned promise rejects with an `AbortError`.
 */
export function timeout(
  ms: number,
  message = `Operation timed out after ${ms}ms.`,
  signal?: AbortSignal,
): Promise<never> {
  if (typeof ms !== 'number' || !Number.isFinite(ms) || ms < 0) {
    return Promise.reject(
      new RangeError('Expected ms to be a non-negative finite number in timeout().'),
    );
  }

  if (signal?.aborted) {
    const reason = signal.reason;
    if (reason instanceof Error) {
      return Promise.reject(reason);
    }
    const abortErr = new Error(typeof reason === 'string' ? reason : 'The operation was aborted.');
    abortErr.name = 'AbortError';
    return Promise.reject(abortErr);
  }

  return new Promise<never>((_resolve, reject) => {
    const onAbort = (): void => {
      clearTimeout(timer);
      const reason = signal?.reason;
      if (reason instanceof Error) {
        reject(reason);
      } else {
        const abortErr = new Error(
          typeof reason === 'string' ? reason : 'The operation was aborted.',
        );
        abortErr.name = 'AbortError';
        reject(abortErr);
      }
    };

    const timer = setTimeout(() => {
      if (signal) {
        signal.removeEventListener('abort', onAbort);
      }
      reject(new TimeoutError(message));
    }, ms);

    if (signal) {
      signal.addEventListener('abort', onAbort, { once: true });
    }
  });
}
