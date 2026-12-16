export interface DebounceOptions {
  /** Invoke on the leading edge of the timeout (default `false`). */
  leading?: boolean;
  /** Invoke on the trailing edge of the timeout (default `true`). */
  trailing?: boolean;
}

export interface DebouncedFunction<T extends (...args: never[]) => unknown> {
  (...args: Parameters<T>): void;
  /** Cancels any pending trailing invocation and resets internal timer state. */
  cancel: () => void;
  /** Immediately invokes any pending trailing call and clears the timer. */
  flush: () => void;
}

/**
 * Creates a debounced version of `fn` that delays invocation until `delayMs` milliseconds
 * have elapsed since the last call.
 *
 * Leading/trailing behavior:
 * - Default (`leading: false, trailing: true`): invokes once after calls stop for `delayMs`.
 * - `leading: true, trailing: false`: invokes immediately on the first call, ignoring subsequent calls until `delayMs` of inactivity.
 * - `leading: true, trailing: true`: invokes immediately on the first call and again after `delayMs` if called during the wait window.
 */
export function debounce<T extends (...args: never[]) => unknown>(
  fn: T,
  delayMs: number,
  options: DebounceOptions = {},
): DebouncedFunction<T> {
  if (typeof fn !== 'function') {
    throw new TypeError('Expected a function as the first argument to debounce().');
  }

  if (typeof delayMs !== 'number' || !Number.isFinite(delayMs) || delayMs < 0) {
    throw new RangeError('Expected delayMs to be a non-negative finite number in debounce().');
  }

  const { leading = false, trailing = true } = options;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastArgs: Parameters<T> | undefined;
  let hasInvokedLeading = false;

  const cancel = (): void => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    lastArgs = undefined;
    hasInvokedLeading = false;
  };

  const flush = (): void => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    if (trailing && lastArgs !== undefined) {
      const argsToCall = lastArgs;
      lastArgs = undefined;
      hasInvokedLeading = false;
      fn(...argsToCall);
    } else {
      lastArgs = undefined;
      hasInvokedLeading = false;
    }
  };

  const debounced = (...args: Parameters<T>): void => {
    const isFirstInWindow = timer === undefined;

    if (timer !== undefined) {
      clearTimeout(timer);
    }

    if (leading && isFirstInWindow) {
      hasInvokedLeading = true;
      lastArgs = undefined;
      fn(...args);
    } else {
      lastArgs = args;
      hasInvokedLeading = false;
    }

    timer = setTimeout(() => {
      timer = undefined;
      if (trailing && lastArgs !== undefined && !hasInvokedLeading) {
        const argsToCall = lastArgs;
        lastArgs = undefined;
        fn(...argsToCall);
      } else {
        lastArgs = undefined;
        hasInvokedLeading = false;
      }
    }, delayMs);
  };

  debounced.cancel = cancel;
  debounced.flush = flush;

  return debounced;
}
