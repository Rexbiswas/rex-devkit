import { sleep } from './sleep.js';

export interface RetryOptions {
  /** Maximum number of retry attempts after the initial attempt (default `3`). */
  retries?: number;
  /** Initial backoff delay in milliseconds (default `100`). */
  delayMs?: number;
  /** Exponential backoff multiplier (default `2`). */
  backoffFactor?: number;
  /** Maximum backoff delay in milliseconds (default `30000`). */
  maxDelayMs?: number;
  /** Optional AbortSignal to cancel pending retries and backoff waits. */
  signal?: AbortSignal;
  /**
   * Custom predicate to decide whether an error should be retried.
   *
   * By default, `AbortError`, `TypeError`, `RangeError`, `SyntaxError`, `ReferenceError`,
   * and errors with `retryable === false` are treated as non-retryable.
   */
  shouldRetry?: (error: unknown, attempt: number) => boolean;
}

function isDefaultRetryable(error: unknown): boolean {
  if (
    error instanceof TypeError ||
    error instanceof RangeError ||
    error instanceof SyntaxError ||
    error instanceof ReferenceError
  ) {
    return false;
  }

  if (error instanceof Error && error.name === 'AbortError') {
    return false;
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'retryable' in error &&
    (error as { retryable?: unknown }).retryable === false
  ) {
    return false;
  }

  return true;
}

/**
 * Executes an async (or sync) operation with exponential backoff retries.
 *
 * Non-retryable errors (such as `AbortError`, `TypeError`, `RangeError`, `SyntaxError`,
 * `ReferenceError`, or errors with `retryable: false`) are never retried unless
 * `options.shouldRetry` explicitly returns `true`.
 */
export async function retry<T>(
  fn: (attempt: number) => Promise<T> | T,
  options: RetryOptions = {},
): Promise<T> {
  if (typeof fn !== 'function') {
    throw new TypeError('Expected a function as the first argument to retry().');
  }

  const {
    retries = 3,
    delayMs = 100,
    backoffFactor = 2,
    maxDelayMs = 30_000,
    signal,
    shouldRetry,
  } = options;

  if (!Number.isInteger(retries) || retries < 0) {
    throw new RangeError('Expected retries to be a non-negative integer in retry().');
  }

  if (!Number.isFinite(delayMs) || delayMs < 0) {
    throw new RangeError('Expected delayMs to be a non-negative finite number in retry().');
  }

  if (!Number.isFinite(backoffFactor) || backoffFactor < 1) {
    throw new RangeError('Expected backoffFactor to be >= 1 in retry().');
  }

  if (!Number.isFinite(maxDelayMs) || maxDelayMs < 0) {
    throw new RangeError('Expected maxDelayMs to be a non-negative finite number in retry().');
  }

  let attempt = 0;

  while (true) {
    if (signal?.aborted) {
      const reason = signal.reason;
      if (reason instanceof Error) {
        throw reason;
      }
      const abortErr = new Error(
        typeof reason === 'string' ? reason : 'The operation was aborted.',
      );
      abortErr.name = 'AbortError';
      throw abortErr;
    }

    try {
      return await fn(attempt);
    } catch (error) {
      const canRetry =
        attempt < retries &&
        (shouldRetry ? shouldRetry(error, attempt) : isDefaultRetryable(error));

      if (!canRetry) {
        throw error;
      }

      const nextDelay = Math.min(delayMs * backoffFactor ** attempt, maxDelayMs);
      attempt += 1;

      if (nextDelay > 0) {
        await sleep(nextDelay, signal);
      }
    }
  }
}
