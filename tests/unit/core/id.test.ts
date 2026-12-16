import { describe, expect, it, vi } from 'vitest';
import {
  generateId,
  generateNanoId,
  generateShortId,
  generateUUID,
} from '../../../src/core/id/index.js';

describe('core/id utilities', () => {
  describe('generateId()', () => {
    it('generates IDs of requested length from the configured alphabet', () => {
      const id = generateId();
      expect(id).toHaveLength(16);

      const hexId = generateId(12, '0123456789abcdef');
      expect(hexId).toMatch(/^[0-9a-f]{12}$/);
    });

    it('validates length and alphabet', () => {
      expect(() => generateId(0)).toThrow(RangeError);
      expect(() => generateId(-3)).toThrow(RangeError);
      expect(() => generateId(8, 'a')).toThrow(RangeError);
    });

    it('throws clearly when Web Crypto API is unavailable', () => {
      const originalCrypto = globalThis.crypto;
      vi.stubGlobal('crypto', undefined);
      try {
        expect(() => generateId()).toThrow(/Web Crypto API/);
      } finally {
        vi.stubGlobal('crypto', originalCrypto);
      }
    });
  });

  describe('generateUUID()', () => {
    it('generates valid RFC 4122 v4 UUIDs', () => {
      const uuidV4Regex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      const u1 = generateUUID();
      const u2 = generateUUID();
      expect(u1).toMatch(uuidV4Regex);
      expect(u2).toMatch(uuidV4Regex);
      expect(u1).not.toBe(u2);
    });

    it('falls back to getRandomValues when randomUUID is absent', () => {
      const originalCrypto = globalThis.crypto;
      vi.stubGlobal('crypto', {
        getRandomValues: (arr: Uint8Array) => originalCrypto.getRandomValues(arr),
      });
      try {
        const uuid = generateUUID();
        expect(uuid).toMatch(
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
        );
      } finally {
        vi.stubGlobal('crypto', originalCrypto);
      }
    });
  });

  describe('generateNanoId()', () => {
    it('generates URL-safe NanoIDs of default and custom sizes', () => {
      expect(generateNanoId()).toMatch(/^[A-Za-z0-9_-]{21}$/);
      expect(generateNanoId(10)).toMatch(/^[A-Za-z0-9_-]{10}$/);
      expect(() => generateNanoId(0)).toThrow(RangeError);
    });
  });

  describe('generateShortId()', () => {
    it('generates compact unambiguous short IDs', () => {
      expect(generateShortId()).toMatch(/^[2-9A-HJ-NP-Za-km-z]{8}$/);
      expect(generateShortId(6)).toMatch(/^[2-9A-HJ-NP-Za-km-z]{6}$/);
      expect(() => generateShortId(-1)).toThrow(RangeError);
    });
  });
});
