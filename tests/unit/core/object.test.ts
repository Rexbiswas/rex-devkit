import { describe, expect, it, vi } from 'vitest';
import {
  deepClone,
  deepEqual,
  deepMerge,
  flattenObject,
  get,
  has,
  isEmpty,
  omit,
  pick,
  set,
} from '../../../src/core/object/index.js';

describe('core/object utilities', () => {
  describe('deepClone()', () => {
    it('deeply clones nested objects, arrays, Dates, RegExps, Maps, Sets, and circular refs', () => {
      const original: Record<string, unknown> = {
        a: 1,
        nested: { list: [1, { b: 2 }] },
        date: new Date('2026-01-01T00:00:00Z'),
        regex: /abc/gi,
        map: new Map([['k', { v: 1 }]]),
        set: new Set([1, 2]),
      };
      original['self'] = original;

      const cloned = deepClone(original);
      expect(cloned).not.toBe(original);
      expect(cloned['nested']).not.toBe(original['nested']);
      expect((cloned['date'] as Date).getTime()).toBe((original['date'] as Date).getTime());
      expect(cloned['date']).not.toBe(original['date']);
      expect(cloned['self']).toBe(cloned);
    });

    it('uses recursive fallback when structuredClone is unavailable', () => {
      vi.stubGlobal('structuredClone', undefined);
      try {
        const original: Record<string, unknown> = {
          a: 1,
          nested: { arr: [1, 2] },
          date: new Date('2026-01-01T00:00:00Z'),
          regex: /abc/gi,
          map: new Map([['k', { v: 1 }]]),
          set: new Set([1, 2]),
        };
        original['self'] = original;
        const cloned = deepClone(original);
        expect(cloned).not.toBe(original);
        expect(cloned['self']).toBe(cloned);
        expect(() => deepClone(() => 'fn')).toThrow(TypeError);
      } finally {
        vi.unstubAllGlobals();
      }
    });
  });

  describe('deepMerge()', () => {
    it('merges nested plain objects without mutating inputs', () => {
      const target = { a: 1, nested: { x: 1, y: 2 }, tags: ['a'] };
      const source = { b: 2, nested: { y: 99, z: 3 }, tags: ['b'] };
      const merged = deepMerge(target, source);

      expect(merged).toEqual({
        a: 1,
        b: 2,
        nested: { x: 1, y: 99, z: 3 },
        tags: ['b'],
      });
      expect(target.nested.y).toBe(2);
      expect(target.tags).toEqual(['a']);
    });

    it('prevents prototype pollution', () => {
      const malicious = JSON.parse('{"__proto__":{"polluted":true}}') as Record<string, unknown>;
      const merged = deepMerge({}, malicious);
      expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
      expect(Object.prototype.hasOwnProperty.call(merged, '__proto__')).toBe(false);
    });

    it('validates inputs', () => {
      expect(() => deepMerge(null as unknown as Record<string, unknown>, {})).toThrow(TypeError);
      expect(() => deepMerge({}, 'bad' as unknown as Record<string, unknown>)).toThrow(TypeError);
    });
  });

  describe('pick() & omit()', () => {
    it('picks and omits specified keys without mutating', () => {
      const user = { id: 1, name: 'Rex', secret: 'xyz' };
      expect(pick(user, ['id', 'name'])).toEqual({ id: 1, name: 'Rex' });
      expect(omit(user, ['secret'])).toEqual({ id: 1, name: 'Rex' });
      expect(user).toEqual({ id: 1, name: 'Rex', secret: 'xyz' });
    });

    it('validates arguments', () => {
      expect(() => pick(null as unknown as object, [])).toThrow(TypeError);
      expect(() => omit([], [])).toThrow(TypeError);
    });
  });

  describe('get(), set(), has()', () => {
    it('reads, checks, and immutably sets nested paths', () => {
      const data = { user: { profile: { name: 'Rex' }, scores: [10, 20] }, empty: null };
      expect(get(data, 'user.profile.name')).toBe('Rex');
      expect(get(data, 'user.scores[1]')).toBe(20);
      expect(get(data, ['user', 'missing'], 'fallback')).toBe('fallback');
      expect(get(data, 'empty')).toBeNull();

      expect(has(data, 'user.profile.name')).toBe(true);
      expect(has(data, 'user.scores[0]')).toBe(true);
      expect(has(data, 'toString')).toBe(false);
      expect(has(data, '__proto__')).toBe(false);

      const updated = set(data, 'user.profile.role', 'admin');
      expect(get(updated, 'user.profile.role')).toBe('admin');
      expect(has(data, 'user.profile.role')).toBe(false);

      const withNestedArr = set({}, 'items[0].name', 'first');
      expect(get(withNestedArr, 'items[0].name')).toBe('first');
      expect(has(null, 'a')).toBe(false);
      expect(has(data, '')).toBe(false);
    });

    it('blocks dangerous prototype pollution paths', () => {
      expect(get({}, '__proto__.polluted', 'safe')).toBe('safe');
      expect(() => set({}, '__proto__.polluted', true)).toThrow(Error);
      expect(() => set({}, 'a.constructor.prototype.x', true)).toThrow(Error);
    });
  });

  describe('isEmpty()', () => {
    it('evaluates emptiness across types', () => {
      expect(isEmpty(null)).toBe(true);
      expect(isEmpty(undefined)).toBe(true);
      expect(isEmpty('')).toBe(true);
      expect(isEmpty([])).toBe(true);
      expect(isEmpty({})).toBe(true);
      expect(isEmpty(new Map())).toBe(true);
      expect(isEmpty(new Set())).toBe(true);

      expect(isEmpty('a')).toBe(false);
      expect(isEmpty([1])).toBe(false);
      expect(isEmpty({ a: 1 })).toBe(false);
      expect(isEmpty(new Map([['a', 1]]))).toBe(false);
      expect(isEmpty(0)).toBe(false);
    });
  });

  describe('deepEqual()', () => {
    it('compares primitives, NaN, Dates, RegExps, arrays, Maps, Sets, and objects', () => {
      expect(deepEqual(Number.NaN, Number.NaN)).toBe(true);
      expect(deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] })).toBe(true);
      expect(deepEqual({ a: 1 }, { a: 2 })).toBe(false);
      expect(deepEqual(new Date('2026-01-01'), new Date('2026-01-01'))).toBe(true);
      expect(deepEqual(/abc/i, /abc/i)).toBe(true);
      expect(deepEqual(/abc/i, /abc/g)).toBe(false);
      expect(deepEqual(new Map([['k', { v: 1 }]]), new Map([['k', { v: 1 }]]))).toBe(true);
      expect(deepEqual(new Map([['k', 1]]), new Map([['k', 2]]))).toBe(false);
      expect(deepEqual(new Set([1, 2]), new Set([1, 2]))).toBe(true);
      expect(deepEqual(new Set([1, 2]), new Set([1, 3]))).toBe(false);
      expect(deepEqual([1, 2], [1, 2, 3])).toBe(false);

      const circA: Record<string, unknown> = { x: 1 };
      const circB: Record<string, unknown> = { x: 1 };
      circA['self'] = circA;
      circB['self'] = circB;
      expect(deepEqual(circA, circB)).toBe(true);
    });
  });

  describe('flattenObject()', () => {
    it('flattens nested plain objects and preserves arrays/null/Date as leaves', () => {
      const date = new Date('2026-01-01T00:00:00Z');
      const input = {
        a: { b: { c: 1 } },
        arr: [1, 2],
        nil: null,
        date,
        emptyObj: {},
      };
      expect(flattenObject(input)).toEqual({
        'a.b.c': 1,
        arr: [1, 2],
        nil: null,
        date,
        emptyObj: {},
      });
    });

    it('validates inputs', () => {
      expect(() => flattenObject(null as unknown as Record<string, unknown>)).toThrow(TypeError);
      expect(() => flattenObject({}, '')).toThrow(TypeError);
    });
  });
});
