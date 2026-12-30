const encoder = new TextEncoder();

function toBytes(value: string | Uint8Array, argName: string): Uint8Array {
  if (typeof value === 'string') {
    return encoder.encode(value);
  }
  if (value instanceof Uint8Array) {
    return value;
  }
  throw new TypeError(`Expected ${argName} to be a string or Uint8Array.`);
}

/**
 * Compares two strings or byte arrays in fixed-iteration time across `max(a.length, b.length)`
 * without early-returning on mismatches.
 *
 * Timing limitation: JavaScript runtimes (JIT compilation, garbage collection, UTF-8 encoding)
 * cannot guarantee strict hardware-level constant-time execution. Do not use this as a sole
 * substitute for proper server-side authentication protocols or `node:crypto.timingSafeEqual`.
 */
export function safeCompare(a: string | Uint8Array, b: string | Uint8Array): boolean {
  const bytesA = toBytes(a, 'first argument');
  const bytesB = toBytes(b, 'second argument');

  const maxLen = Math.max(bytesA.length, bytesB.length);
  let diff = bytesA.length ^ bytesB.length;

  for (let i = 0; i < maxLen; i++) {
    const byteA = i < bytesA.length ? (bytesA[i] as number) : 0;
    const byteB = i < bytesB.length ? (bytesB[i] as number) : 0;
    diff |= byteA ^ byteB;
  }

  return diff === 0;
}

/**
 * Alias for `safeCompare()`. Performs a fixed-iteration comparison of two strings or byte arrays.
 *
 * Timing limitation: JavaScript runtimes cannot guarantee true hardware constant-time execution.
 */
export function constantTimeCompare(a: string | Uint8Array, b: string | Uint8Array): boolean {
  return safeCompare(a, b);
}
