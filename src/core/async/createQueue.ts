export interface QueueOptions {
  /** Maximum number of tasks running concurrently (default `1`). */
  concurrency?: number;
}

export interface QueueAddOptions {
  /** Optional AbortSignal to cancel a task while it is still queued (or pass through to the task). */
  signal?: AbortSignal;
}

export interface TaskQueue {
  /** Adds a task to the queue and returns a promise resolving/rejecting with its result. */
  add: <T>(task: (signal?: AbortSignal) => Promise<T> | T, options?: QueueAddOptions) => Promise<T>;
  /** Number of tasks waiting in the queue (not yet started). */
  readonly pending: number;
  /** Number of tasks currently executing. */
  readonly activeCount: number;
  /** Total number of queued + running tasks. */
  readonly size: number;
  /** Clears all pending (not yet started) tasks from the queue, rejecting them with an AbortError. */
  clear: () => void;
  /** Resolves when all queued and active tasks have settled. */
  onIdle: () => Promise<void>;
}

interface QueuedEntry {
  run: () => void;
  cancel: (reason?: unknown) => void;
}

function makeAbortError(reason?: unknown): Error {
  if (reason instanceof Error) {
    return reason;
  }
  const err = new Error(typeof reason === 'string' ? reason : 'The queued task was aborted.');
  err.name = 'AbortError';
  return err;
}

/**
 * Creates a concurrency-limited async task queue.
 *
 * Tasks are executed in FIFO order up to `concurrency` concurrent executions.
 * Rejected tasks do not stall subsequent queued tasks.
 */
export function createQueue(options: QueueOptions = {}): TaskQueue {
  const { concurrency = 1 } = options;

  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new RangeError('Expected concurrency to be a positive integer (>= 1) in createQueue().');
  }

  const queue: QueuedEntry[] = [];
  let activeCount = 0;
  let idleResolvers: (() => void)[] = [];

  const notifyIdleIfDone = (): void => {
    if (activeCount === 0 && queue.length === 0 && idleResolvers.length > 0) {
      const resolvers = idleResolvers;
      idleResolvers = [];
      for (const resolve of resolvers) {
        resolve();
      }
    }
  };

  const pump = (): void => {
    while (activeCount < concurrency && queue.length > 0) {
      const next = queue.shift();
      if (next) {
        next.run();
      }
    }
    notifyIdleIfDone();
  };

  const add = <T>(
    task: (signal?: AbortSignal) => Promise<T> | T,
    addOptions: QueueAddOptions = {},
  ): Promise<T> => {
    if (typeof task !== 'function') {
      return Promise.reject(
        new TypeError('Expected a function as the first argument to queue.add().'),
      );
    }

    const { signal } = addOptions;
    if (signal?.aborted) {
      return Promise.reject(makeAbortError(signal.reason));
    }

    return new Promise<T>((resolve, reject) => {
      let settled = false;

      const cleanupAbort = (): void => {
        if (signal) {
          signal.removeEventListener('abort', onAbort);
        }
      };

      const entry: QueuedEntry = {
        run: () => {
          if (settled) {
            return;
          }
          activeCount += 1;
          Promise.resolve()
            .then(() => task(signal))
            .then(
              (value) => {
                settled = true;
                cleanupAbort();
                resolve(value);
              },
              (err: unknown) => {
                settled = true;
                cleanupAbort();
                reject(err);
              },
            )
            .finally(() => {
              activeCount -= 1;
              pump();
            });
        },
        cancel: (reason?: unknown) => {
          if (!settled) {
            settled = true;
            cleanupAbort();
            reject(makeAbortError(reason));
          }
        },
      };

      const onAbort = (): void => {
        const idx = queue.indexOf(entry);
        if (idx !== -1) {
          queue.splice(idx, 1);
          entry.cancel(signal?.reason);
          notifyIdleIfDone();
        }
      };

      if (signal) {
        signal.addEventListener('abort', onAbort, { once: true });
      }

      queue.push(entry);
      pump();
    });
  };

  const clear = (): void => {
    while (queue.length > 0) {
      const entry = queue.shift();
      entry?.cancel('Queue cleared.');
    }
    notifyIdleIfDone();
  };

  const onIdle = (): Promise<void> => {
    if (activeCount === 0 && queue.length === 0) {
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => {
      idleResolvers.push(resolve);
    });
  };

  return {
    add,
    get pending() {
      return queue.length;
    },
    get activeCount() {
      return activeCount;
    },
    get size() {
      return queue.length + activeCount;
    },
    clear,
    onIdle,
  };
}
