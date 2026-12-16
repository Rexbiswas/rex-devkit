import { timeout } from './timeout.js';

export interface WithTimeoutOptions {
  /** Custom error message if the operation times out. */
  message?: string;
  /** Optional AbortSignal to cancel the timeout wait. */
  signal?: AbortSignal;
}

/**
 * Races `task` (a Promise or factory function returning a Promise) against a timeout of `ms` ms.
 *
 * Cleans up the internal timer immediately when `task` settles so no dangling timers leak.
 */
export async function withTimeout<T>(
  task: Promise<T> | (() => Promise<T>),
  ms: number,
  options: WithTimeoutOptions = {},
): Promise<T> {
  const { message, signal } = options;

  if (typeof ms !== 'number' || !Number.isFinite(ms) || ms < 0) {
    throw new RangeError('Expected ms to be a non-negative finite number in withTimeout().');
  }

  const promise = typeof task === 'function' ? task() : task;
  if (!(promise instanceof Promise) && (typeof promise !== 'object' || promise === null)) {
    throw new TypeError('Expected a Promise or Promise-returning function in withTimeout().');
  }

  const controller = new AbortController();
  const forwardAbort = (): void => {
    controller.abort(signal?.reason);
  };

  if (signal) {
    if (signal.aborted) {
      controller.abort(signal.reason);
    } else {
      signal.addEventListener('abort', forwardAbort, { once: true });
    }
  }

  try {
    return await Promise.race([promise, timeout(ms, message, controller.signal)]);
  } finally {
    controller.abort();
    if (signal) {
      signal.removeEventListener('abort', forwardAbort);
    }
  }
}
