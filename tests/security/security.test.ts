import { describe, expect, it, vi } from 'vitest';
import {
  SECURITY_MODULE_NAME,
  constantTimeCompare,
  decodeBase64,
  decodeBase64URL,
  encodeBase64,
  encodeBase64URL,
  escapeHTML,
  normalizeInput,
  safeCompare,
  sanitizeHTMLText,
  sanitizeString,
  secureRandomBytes,
  secureRandomInt,
  secureRandomString,
  secureRandomUUID,
  stripHTMLTags,
} from '../../src/security/index.js';

describe('security module', () => {
  it('exports the security module identifier and core escapeHTML re-export', () => {
    expect(SECURITY_MODULE_NAME).toBe('@rexbiswas/devkit/security');
    expect(escapeHTML('<a>')).toBe('&lt;a&gt;');
  });

  describe('sanitization & normalization', () => {
    it('normalizeInput trims, normalizes Unicode, collapses whitespace, and lowercases', () => {
      const decomposed = 'e\u0301'; // e + combining acute
      expect(normalizeInput(`  ${decomposed}  `)).toBe('\u00e9');
      expect(
        normalizeInput('  Hello   WORLD \n\t Test  ', {
          collapseWhitespace: true,
          lowercase: true,
        }),
      ).toBe('hello world test');
      expect(normalizeInput('')).toBe('');
      expect(() => normalizeInput(null as unknown as string)).toThrow(TypeError);
    });

    it('sanitizeString strips control chars while preserving tabs/newlines and enforces maxLength', () => {
      expect(sanitizeString('  ab\u0000cd\u0007\n\tef  ')).toBe('abcd\n\tef');
      expect(sanitizeString('🚀🔥✨🎉', { maxLength: 2 })).toBe('🚀🔥');
      expect(sanitizeString('')).toBe('');
      expect(() => sanitizeString(123 as unknown as string)).toThrow(TypeError);
      expect(() => sanitizeString('abc', { maxLength: -1 })).toThrow(RangeError);
    });

    it('sanitizeHTMLText cleans control chars and escapes HTML entities', () => {
      expect(sanitizeHTMLText('a\u0000<script>"x"</script>')).toBe(
        'a&lt;script&gt;&quot;x&quot;&lt;/script&gt;',
      );
      expect(() => sanitizeHTMLText(null as unknown as string)).toThrow(TypeError);
    });

    it('stripHTMLTags removes tags linearly without ReDoS', () => {
      expect(stripHTMLTags('<p data-x="a>b">Hello <b>World</b></p>')).toBe('Hello World');
      expect(stripHTMLTags('')).toBe('');
      expect(stripHTMLTags('<unclosed')).toBe('');
      expect(() => stripHTMLTags(null as unknown as string)).toThrow(TypeError);
    });
  });

  describe('safe comparison', () => {
    it('compares strings and Uint8Arrays accurately across equal, unequal, empty, and differing lengths', () => {
      expect(safeCompare('secret-token', 'secret-token')).toBe(true);
      expect(safeCompare('secret-token', 'secret-tokeN')).toBe(false);
      expect(safeCompare('short', 'much-longer-string')).toBe(false);
      expect(safeCompare('', '')).toBe(true);
      expect(safeCompare('', 'a')).toBe(false);
      expect(safeCompare('héllo', 'héllo')).toBe(true);
      expect(constantTimeCompare(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 3]))).toBe(true);
      expect(constantTimeCompare(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 4]))).toBe(false);
      expect(() => safeCompare(123 as unknown as string, 'a')).toThrow(TypeError);
    });
  });

  describe('secure random utilities', () => {
    it('generates secure random bytes, ints, strings, and UUIDs', () => {
      const bytes = secureRandomBytes(32);
      expect(bytes).toBeInstanceOf(Uint8Array);
      expect(bytes).toHaveLength(32);
      expect(secureRandomBytes(0)).toHaveLength(0);

      for (let i = 0; i < 20; i++) {
        const n = secureRandomInt(5, 10);
        expect(Number.isInteger(n)).toBe(true);
        expect(n).toBeGreaterThanOrEqual(5);
        expect(n).toBeLessThanOrEqual(10);
      }
      expect(secureRandomInt(7, 7)).toBe(7);

      expect(secureRandomString()).toHaveLength(32);
      expect(secureRandomString(10, '01')).toMatch(/^[01]{10}$/);
      expect(secureRandomUUID()).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      );
    });

    it('validates arguments and fails explicitly when Web Crypto API is unavailable', () => {
      expect(() => secureRandomBytes(-1)).toThrow(RangeError);
      expect(() => secureRandomInt(10, 5)).toThrow(RangeError);
      expect(() => secureRandomInt(1.5, 5)).toThrow(RangeError);
      expect(() => secureRandomInt(0, 0x1_0000_0005)).toThrow(RangeError);
      expect(() => secureRandomString(0)).toThrow(RangeError);
      expect(() => secureRandomString(8, 'a')).toThrow(RangeError);

      const originalCrypto = globalThis.crypto;
      vi.stubGlobal('crypto', undefined);
      try {
        expect(() => secureRandomBytes(16)).toThrow(/Web Crypto API/);
        expect(() => secureRandomInt(1, 10)).toThrow(/Web Crypto API/);
        expect(() => secureRandomUUID()).toThrow(/Web Crypto API/);
      } finally {
        vi.stubGlobal('crypto', originalCrypto);
      }
    });
  });

  describe('encoding utilities', () => {
    it('encodes and decodes Base64 and Base64URL with full Unicode support', () => {
      const sample = 'Hello, 世界 🚀 +/?=';
      const b64 = encodeBase64(sample);
      expect(decodeBase64(b64)).toBe(sample);

      const b64Url = encodeBase64URL(sample);
      expect(b64Url).not.toMatch(/[+/=]/);
      expect(decodeBase64URL(b64Url)).toBe(sample);

      expect(encodeBase64('')).toBe('');
      expect(decodeBase64('')).toBe('');
      expect(encodeBase64URL('')).toBe('');
      expect(decodeBase64URL('')).toBe('');
      expect(encodeBase64(new Uint8Array([72, 105]))).toBe('SGk=');
    });

    it('rejects invalid Base64 and Base64URL inputs', () => {
      expect(() => encodeBase64(123 as unknown as string)).toThrow(TypeError);
      expect(() => decodeBase64(123 as unknown as string)).toThrow(TypeError);
      expect(() => decodeBase64('abc')).toThrow(Error);
      expect(() => decodeBase64('!@#$')).toThrow(Error);
      expect(() => decodeBase64URL(123 as unknown as string)).toThrow(TypeError);
      expect(() => decodeBase64URL('a')).toThrow(Error);
      expect(() => decodeBase64URL('ab+c')).toThrow(Error);
    });
  });
});
