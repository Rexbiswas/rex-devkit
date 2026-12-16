function createAbortError(signal: AbortSignal): Error {
  if (signal.reason instanceof Error) {
    return signal.reason;
  }
  const error = new Error(
    typeof signal.reason === 'string' ? signal.reason : 'The operation was aborted.',
  );
  error.name = 'AbortError';
  return error;
}

/**
 * Resolves after `ms` milliseconds, or rejects with an `AbortError` if `signal` is aborted.
 *
 * Cleans up the underlying timer and abort event listener on settlement to prevent leaks.
 */
export function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  if (typeof ms !== 'number' || !Number.isFinite(ms) || ms < 0) {
    return Promise.reject(
      new RangeError('Expected ms to be a non-negative finite number in sleep().'),
    );
  }

  if (signal?.aborted) {
    return Promise.reject(createAbortError(signal));
  }

  return new Promise<void>((resolve, reject) => {
    const onAbort = (): void => {
      clearTimeout(timer);
      if (signal) {
        reject(createAbortError(signal));
      }
    };

    const timer = setTimeout(() => {
      if (signal) {
        signal.removeEventListener('abort', onAbort);
      }
      resolve();
    }, ms);

    if (signal) {
      signal.addEventListener('abort', onAbort, { once: true });
    }
  });
}
