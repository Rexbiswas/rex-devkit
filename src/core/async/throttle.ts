export interface ThrottleOptions {
  /** Invoke on the leading edge of each interval (default `true`). */
  leading?: boolean;
  /** Invoke on the trailing edge if called during the cooldown window (default `true`). */
  trailing?: boolean;
}

export interface ThrottledFunction<T extends (...args: never[]) => unknown> {
  (...args: Parameters<T>): void;
  /** Cancels any scheduled trailing invocation and resets internal timer state. */
  cancel: () => void;
}

/**
 * Creates a throttled version of `fn` that invokes at most once per `intervalMs` milliseconds.
 *
 * Leading/trailing behavior:
 * - Default (`leading: true, trailing: true`): invokes immediately on the first call and once at the end of the interval if called again during cooldown.
 * - `leading: false, trailing: true`: waits until the end of the interval before invoking with the latest arguments.
 * - `leading: true, trailing: false`: invokes immediately and drops calls during cooldown.
 */
export function throttle<T extends (...args: never[]) => unknown>(
  fn: T,
  intervalMs: number,
  options: ThrottleOptions = {},
): ThrottledFunction<T> {
  if (typeof fn !== 'function') {
    throw new TypeError('Expected a function as the first argument to throttle().');
  }

  if (typeof intervalMs !== 'number' || !Number.isFinite(intervalMs) || intervalMs < 0) {
    throw new RangeError('Expected intervalMs to be a non-negative finite number in throttle().');
  }

  const { leading = true, trailing = true } = options;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastInvokeTime = 0;
  let pendingArgs: Parameters<T> | undefined;

  const cancel = (): void => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    lastInvokeTime = 0;
    pendingArgs = undefined;
  };

  const invoke = (args: Parameters<T>): void => {
    lastInvokeTime = Date.now();
    fn(...args);
  };

  const throttled = (...args: Parameters<T>): void => {
    const now = Date.now();

    if (lastInvokeTime === 0 && !leading) {
      lastInvokeTime = now;
    }

    const remaining = intervalMs - (now - lastInvokeTime);

    if (remaining <= 0 || remaining > intervalMs) {
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
      }
      pendingArgs = undefined;
      invoke(args);
    } else if (trailing) {
      pendingArgs = args;
      if (timer === undefined) {
        timer = setTimeout(() => {
          timer = undefined;
          lastInvokeTime = leading ? Date.now() : 0;
          if (pendingArgs !== undefined) {
            const argsToCall = pendingArgs;
            pendingArgs = undefined;
            fn(...argsToCall);
          }
        }, remaining);
      }
    }
  };

  throttled.cancel = cancel;
  return throttled;
}
