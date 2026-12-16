/**
 * Resolves all promises or task functions in `tasks` and returns their settled results
 * with preserved tuple/element types.
 */
export function promiseAllSettled<T extends readonly unknown[]>(
  tasks: T,
): Promise<{ -readonly [P in keyof T]: PromiseSettledResult<Awaited<T[P]>> }> {
  if (!Array.isArray(tasks)) {
    return Promise.reject(
      new TypeError('Expected an array of promises or values in promiseAllSettled().'),
    );
  }

  return Promise.allSettled(tasks);
}
