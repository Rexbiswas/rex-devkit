function formatUuidFromBytes(bytes: Uint8Array): string {
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'));
  return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex.slice(6, 8).join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10, 16).join('')}`;
}

/**
 * Generates an RFC 4122 version 4 UUID using cryptographically secure randomness.
 *
 * Uses `globalThis.crypto.randomUUID()` when available, falling back to
 * `globalThis.crypto.getRandomValues()` with standard v4 version/variant bits.
 */
export function generateUUID(): string {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj) {
    throw new Error(
      'Cryptographically secure random number generator (Web Crypto API) is not available in this environment.',
    );
  }

  if (typeof cryptoObj.randomUUID === 'function') {
    return cryptoObj.randomUUID();
  }

  if (typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error(
      'Cryptographically secure random number generator (Web Crypto API) is not available in this environment.',
    );
  }

  const bytes = new Uint8Array(16);
  cryptoObj.getRandomValues(bytes);

  // Set version 4 (0100xxxx) and RFC 4122 variant (10xxxxxx)
  bytes[6] = ((bytes[6] as number) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] as number) & 0x3f) | 0x80;

  return formatUuidFromBytes(bytes);
}
