const DEFAULT_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

function getCrypto(): Crypto {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error(
      'Cryptographically secure random number generator (Web Crypto API) is not available in this environment.',
    );
  }
  return cryptoObj;
}

/**
 * Generates a cryptographically random identifier using rejection sampling to avoid modulo bias.
 *
 * Collision note: custom-length identifiers are probabilistic and NOT guaranteed to be
 * universally collision-free. Collision probability increases rapidly for short lengths
 * (birthday paradox); use `generateUUID()` or >= 21-character NanoIDs for low collision risk.
 */
export function generateId(length = 16, alphabet = DEFAULT_ALPHABET): string {
  if (!Number.isInteger(length) || length < 1) {
    throw new RangeError('Expected length to be a positive integer (>= 1) in generateId().');
  }

  if (typeof alphabet !== 'string' || alphabet.length < 2 || alphabet.length > 256) {
    throw new RangeError(
      'Expected alphabet to be a string with 2 to 256 characters in generateId().',
    );
  }

  const cryptoObj = getCrypto();
  const alphabetLen = alphabet.length;
  const maxValidByte = 256 - (256 % alphabetLen);
  const buffer = new Uint8Array(Math.max(length * 2, 32));
  let result = '';

  while (result.length < length) {
    cryptoObj.getRandomValues(buffer);
    for (let i = 0; i < buffer.length && result.length < length; i++) {
      const byte = buffer[i] as number;
      if (byte < maxValidByte) {
        result += alphabet[byte % alphabetLen];
      }
    }
  }

  return result;
}
