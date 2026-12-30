const DEFAULT_SECURE_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

function getWebCrypto(): Crypto {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error(
      'Cryptographically secure random number generator (Web Crypto API) is not available in this runtime.',
    );
  }
  return cryptoObj;
}

/**
 * Generates `length` cryptographically secure random bytes using `globalThis.crypto.getRandomValues()`.
 *
 * Never falls back to `Math.random()`. Throws if the Web Crypto API is unavailable.
 */
export function secureRandomBytes(length: number): Uint8Array {
  if (!Number.isInteger(length) || length < 0) {
    throw new RangeError('Expected length to be a non-negative integer in secureRandomBytes().');
  }

  const cryptoObj = getWebCrypto();
  const bytes = new Uint8Array(length);

  // Web Crypto getRandomValues has a 65536-byte per-call quota in browsers and Node.js.
  const MAX_CHUNK = 65_536;
  for (let offset = 0; offset < length; offset += MAX_CHUNK) {
    const chunk = bytes.subarray(offset, Math.min(offset + MAX_CHUNK, length));
    cryptoObj.getRandomValues(chunk);
  }

  return bytes;
}

/**
 * Generates a cryptographically secure integer in the inclusive range `[min, max]`
 * using unbiased rejection sampling over 32-bit unsigned random integers.
 *
 * Supports ranges up to `0xFFFFFFFF` (`2^32 - 1`). Never falls back to `Math.random()`.
 */
export function secureRandomInt(min: number, max: number): number {
  if (!Number.isInteger(min) || !Number.isInteger(max)) {
    throw new RangeError('Expected min and max to be integers in secureRandomInt().');
  }

  if (min > max) {
    throw new RangeError('Expected min to be less than or equal to max in secureRandomInt().');
  }

  const span = max - min + 1;
  if (span > 0x1_0000_0000) {
    throw new RangeError('Range (max - min + 1) must not exceed 2^32 in secureRandomInt().');
  }

  if (span === 1) {
    return min;
  }

  const cryptoObj = getWebCrypto();
  const maxValid = 0x1_0000_0000 - (0x1_0000_0000 % span);
  const buf = new Uint32Array(1);

  while (true) {
    cryptoObj.getRandomValues(buf);
    const value = buf[0] as number;
    if (value < maxValid) {
      return min + (value % span);
    }
  }
}

/**
 * Generates a cryptographically secure random string of `length` characters (default `32`)
 * from `alphabet` using rejection sampling to eliminate modulo bias.
 */
export function secureRandomString(length = 32, alphabet = DEFAULT_SECURE_ALPHABET): string {
  if (!Number.isInteger(length) || length < 1) {
    throw new RangeError(
      'Expected length to be a positive integer (>= 1) in secureRandomString().',
    );
  }

  if (typeof alphabet !== 'string' || alphabet.length < 2 || alphabet.length > 256) {
    throw new RangeError(
      'Expected alphabet to be a string with 2 to 256 characters in secureRandomString().',
    );
  }

  const alphabetLen = alphabet.length;
  const maxValidByte = 256 - (256 % alphabetLen);
  let result = '';

  while (result.length < length) {
    const bytes = secureRandomBytes(Math.max(length * 2, 32));
    for (let i = 0; i < bytes.length && result.length < length; i++) {
      const byte = bytes[i] as number;
      if (byte < maxValidByte) {
        result += alphabet[byte % alphabetLen];
      }
    }
  }

  return result;
}

/**
 * Generates a cryptographically secure RFC 4122 version 4 UUID using `crypto.randomUUID()`
 * (with `crypto.getRandomValues()` fallback). Never falls back to `Math.random()`.
 */
export function secureRandomUUID(): string {
  const cryptoObj = getWebCrypto();

  if (typeof cryptoObj.randomUUID === 'function') {
    return cryptoObj.randomUUID();
  }

  const bytes = secureRandomBytes(16);
  bytes[6] = ((bytes[6] as number) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] as number) & 0x3f) | 0x80;

  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'));
  return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex.slice(6, 8).join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10, 16).join('')}`;
}
