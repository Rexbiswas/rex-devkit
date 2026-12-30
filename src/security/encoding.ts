const BASE64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const BASE64_LOOKUP = new Uint8Array(128).fill(255);
for (let i = 0; i < BASE64_ALPHABET.length; i++) {
  BASE64_LOOKUP[BASE64_ALPHABET.charCodeAt(i)] = i;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder('utf-8', { fatal: true });

function encodeBytesToBase64(bytes: Uint8Array): string {
  if (bytes.length === 0) {
    return '';
  }

  let output = '';
  const len = bytes.length;

  for (let i = 0; i < len; i += 3) {
    const b0 = bytes[i] as number;
    const hasB1 = i + 1 < len;
    const hasB2 = i + 2 < len;
    const b1 = hasB1 ? (bytes[i + 1] as number) : 0;
    const b2 = hasB2 ? (bytes[i + 2] as number) : 0;

    const triple = (b0 << 16) | (b1 << 8) | b2;

    output += BASE64_ALPHABET[(triple >> 18) & 0x3f];
    output += BASE64_ALPHABET[(triple >> 12) & 0x3f];
    output += hasB1 ? BASE64_ALPHABET[(triple >> 6) & 0x3f] : '=';
    output += hasB2 ? BASE64_ALPHABET[triple & 0x3f] : '=';
  }

  return output;
}

function decodeBase64ToBytes(encoded: string): Uint8Array {
  if (typeof encoded !== 'string') {
    throw new TypeError('Expected a Base64 string in decodeBase64().');
  }

  if (encoded.length === 0) {
    return new Uint8Array(0);
  }

  if (encoded.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
    throw new Error('Invalid Base64 input string.');
  }

  const padding = encoded.endsWith('==') ? 2 : encoded.endsWith('=') ? 1 : 0;
  const outputLen = (encoded.length / 4) * 3 - padding;
  const bytes = new Uint8Array(outputLen);

  let outIdx = 0;
  for (let i = 0; i < encoded.length; i += 4) {
    const c0 = encoded.charCodeAt(i);
    const c1 = encoded.charCodeAt(i + 1);
    const c2 = encoded.charCodeAt(i + 2);
    const c3 = encoded.charCodeAt(i + 3);

    const v0 = BASE64_LOOKUP[c0] as number;
    const v1 = BASE64_LOOKUP[c1] as number;
    const v2 = c2 === 61 ? 0 : (BASE64_LOOKUP[c2] as number);
    const v3 = c3 === 61 ? 0 : (BASE64_LOOKUP[c3] as number);

    const triple = (v0 << 18) | (v1 << 12) | (v2 << 6) | v3;

    if (outIdx < outputLen) bytes[outIdx++] = (triple >> 16) & 0xff;
    if (outIdx < outputLen) bytes[outIdx++] = (triple >> 8) & 0xff;
    if (outIdx < outputLen) bytes[outIdx++] = triple & 0xff;
  }

  return bytes;
}

/**
 * Encodes a UTF-8 string or `Uint8Array` into standard Base64.
 *
 * Security note: Base64 is an encoding format, NOT encryption. It provides zero confidentiality.
 */
export function encodeBase64(input: string | Uint8Array): string {
  if (typeof input === 'string') {
    return encodeBytesToBase64(textEncoder.encode(input));
  }
  if (input instanceof Uint8Array) {
    return encodeBytesToBase64(input);
  }
  throw new TypeError('Expected a string or Uint8Array as input to encodeBase64().');
}

/**
 * Decodes a standard Base64 string into a UTF-8 string.
 *
 * Throws on malformed Base64 or invalid UTF-8 byte sequences. Base64 is NOT encryption.
 */
export function decodeBase64(encoded: string): string {
  const bytes = decodeBase64ToBytes(encoded);
  return textDecoder.decode(bytes);
}

/**
 * Encodes a UTF-8 string or `Uint8Array` into URL-safe Base64URL (RFC 4648 §5, unpadded).
 *
 * Security note: Base64URL is an encoding format, NOT encryption.
 */
export function encodeBase64URL(input: string | Uint8Array): string {
  return encodeBase64(input).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Decodes an unpadded or padded Base64URL string into a UTF-8 string.
 *
 * Throws on malformed Base64URL or invalid UTF-8 byte sequences. Base64URL is NOT encryption.
 */
export function decodeBase64URL(encoded: string): string {
  if (typeof encoded !== 'string') {
    throw new TypeError('Expected a Base64URL string in decodeBase64URL().');
  }

  if (encoded.length === 0) {
    return '';
  }

  if (!/^[A-Za-z0-9_-]+={0,2}$/.test(encoded)) {
    throw new Error('Invalid Base64URL input string.');
  }

  const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const mod = normalized.length % 4;
  if (mod === 1) {
    throw new Error('Invalid Base64URL input length.');
  }

  const padded = mod === 0 ? normalized : normalized + '='.repeat(4 - mod);
  return decodeBase64(padded);
}
