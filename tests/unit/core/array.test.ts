import { describe, expect, it } from 'vitest';
import {
  chunk,
  compact,
  difference,
  flatten,
  groupBy,
  intersection,
  partition,
  shuffle,
  sortBy,
  unique,
} from '../../../src/core/array/index.js';

describe('core/array utilities', () => {
  describe('unique()', () => {
    it('deduplicates primitives preserving first-seen order', () => {
      const input = [1, 2, 2, 3, 1, 4];
      expect(unique(input)).toEqual([1, 2, 3, 4]);
      expect(input).toEqual([1, 2, 2, 3, 1, 4]);
    });

    it('deduplicates objects using keySelector', () => {
      const items = [
        { id: 1, name: 'a' },
        { id: 2, name: 'b' },
        { id: 1, name: 'c' },
      ];
      expect(unique(items, (item) => item.id)).toEqual([
        { id: 1, name: 'a' },
        { id: 2, name: 'b' },
      ]);
    });

    it('handles empty arrays and invalid inputs', () => {
      expect(unique([])).toEqual([]);
      expect(() => unique('not-array' as unknown as number[])).toThrow(TypeError);
      expect(() => unique([1, 2], 'not-fn' as unknown as (x: number) => unknown)).toThrow(
        TypeError,
      );
    });
  });

  describe('chunk()', () => {
    it('splits array into even and remainder chunks without mutating', () => {
      const input = [1, 2, 3, 4, 5];
      expect(chunk(input, 2)).toEqual([[1, 2], [3, 4], [5]]);
      expect(chunk(input, 10)).toEqual([[1, 2, 3, 4, 5]]);
      expect(input).toEqual([1, 2, 3, 4, 5]);
    });

    it('handles empty arrays and invalid sizes', () => {
      expect(chunk([], 3)).toEqual([]);
      expect(() => chunk([1, 2], 0)).toThrow(RangeError);
      expect(() => chunk([1, 2], -1)).toThrow(RangeError);
      expect(() => chunk([1, 2], 1.5)).toThrow(RangeError);
      expect(() => chunk(null as unknown as number[], 2)).toThrow(TypeError);
    });
  });

  describe('groupBy()', () => {
    it('groups items by key and preserves order', () => {
      const items = [
        { type: 'fruit', name: 'apple' },
        { type: 'veg', name: 'carrot' },
        { type: 'fruit', name: 'banana' },
      ];
      expect(groupBy(items, (i) => i.type)).toEqual({
        fruit: [
          { type: 'fruit', name: 'apple' },
          { type: 'fruit', name: 'banana' },
        ],
        veg: [{ type: 'veg', name: 'carrot' }],
      });
    });

    it('handles __proto__ safely without prototype pollution', () => {
      const grouped = groupBy(['a'], () => '__proto__');
      expect(Object.prototype.hasOwnProperty.call(grouped, '__proto__')).toBe(true);
      expect(grouped['__proto__']).toEqual(['a']);
      expect(({} as Record<string, unknown>)['__proto__']).not.toEqual(['a']);
    });

    it('handles empty arrays and invalid inputs', () => {
      expect(groupBy([], (x) => String(x))).toEqual({});
      expect(() => groupBy(null as unknown as number[], () => 'k')).toThrow(TypeError);
      expect(() => groupBy([1], null as unknown as (x: number) => string)).toThrow(TypeError);
    });
  });

  describe('flatten()', () => {
    it('flattens to default depth 1 and configurable depth including Infinity', () => {
      const nested = [1, [2, [3, [4]]]];
      expect(flatten(nested)).toEqual([1, 2, [3, [4]]]);
      expect(flatten(nested, 0)).toEqual([1, [2, [3, [4]]]]);
      expect(flatten(nested, 2)).toEqual([1, 2, 3, [4]]);
      expect(flatten<number>(nested, Infinity)).toEqual([1, 2, 3, 4]);
    });

    it('handles empty arrays and invalid inputs', () => {
      expect(flatten([])).toEqual([]);
      expect(() => flatten('nope' as unknown as unknown[])).toThrow(TypeError);
      expect(() => flatten([1], -1)).toThrow(RangeError);
      expect(() => flatten([1], 1.5)).toThrow(RangeError);
      expect(() => flatten([1], Number.NaN)).toThrow(RangeError);
    });
  });

  describe('shuffle()', () => {
    it('returns a permutation without mutating the original array', () => {
      const input = [1, 2, 3, 4, 5, 6, 7, 8];
      const shuffled = shuffle(input);
      expect(shuffled).toHaveLength(input.length);
      expect([...shuffled].sort((a, b) => a - b)).toEqual(input);
      expect(input).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    });

    it('handles empty/single-element arrays and invalid inputs', () => {
      expect(shuffle([])).toEqual([]);
      expect(shuffle([42])).toEqual([42]);
      expect(() => shuffle(undefined as unknown as number[])).toThrow(TypeError);
    });
  });

  describe('difference()', () => {
    it('returns elements not present in values', () => {
      expect(difference([1, 2, 2, 3, 4], [2, 4])).toEqual([1, 3]);
      expect(difference([1, 2], [])).toEqual([1, 2]);
      expect(difference([], [1, 2])).toEqual([]);
    });

    it('validates array arguments', () => {
      expect(() => difference(null as unknown as number[], [])).toThrow(TypeError);
      expect(() => difference([], null as unknown as number[])).toThrow(TypeError);
    });
  });

  describe('intersection()', () => {
    it('returns unique common elements preserving first-seen order', () => {
      expect(intersection([1, 2, 2, 3, 4], [2, 4, 4, 5])).toEqual([2, 4]);
      expect(intersection([], [1, 2])).toEqual([]);
      expect(intersection([1, 2], [])).toEqual([]);
    });

    it('validates array arguments', () => {
      expect(() => intersection(null as unknown as number[], [])).toThrow(TypeError);
      expect(() => intersection([], null as unknown as number[])).toThrow(TypeError);
    });
  });

  describe('compact()', () => {
    it('removes all falsy values', () => {
      const input = [0, 1, false, 2, '', 3, null, undefined, Number.NaN, 'ok'];
      expect(compact(input)).toEqual([1, 2, 3, 'ok']);
      expect(compact([])).toEqual([]);
    });

    it('validates input is an array', () => {
      expect(() => compact({} as unknown as unknown[])).toThrow(TypeError);
    });
  });

  describe('partition()', () => {
    it('splits elements into matching and non-matching arrays', () => {
      const [evens, odds] = partition([1, 2, 3, 4, 5], (n) => n % 2 === 0);
      expect(evens).toEqual([2, 4]);
      expect(odds).toEqual([1, 3, 5]);
      expect(partition([], () => true)).toEqual([[], []]);
    });

    it('validates inputs', () => {
      expect(() => partition(null as unknown as number[], () => true)).toThrow(TypeError);
      expect(() => partition([1], null as unknown as (n: number) => boolean)).toThrow(TypeError);
    });
  });

  describe('sortBy()', () => {
    it('sorts by property key or selector in asc and desc order without mutating', () => {
      const users = [
        { name: 'Charlie', age: 30 },
        { name: 'Alice', age: 25 },
        { name: 'Bob', age: 35 },
      ];
      expect(sortBy(users, 'age').map((u) => u.name)).toEqual(['Alice', 'Charlie', 'Bob']);
      expect(sortBy(users, (u) => u.name, 'desc').map((u) => u.name)).toEqual([
        'Charlie',
        'Bob',
        'Alice',
      ]);
      expect(users[0]?.name).toBe('Charlie');
    });

    it('places null/undefined/NaN at the end and sorts Dates by timestamp', () => {
      const d1 = new Date('2025-01-01T00:00:00Z');
      const d2 = new Date('2024-01-01T00:00:00Z');
      expect(sortBy([d1, d2], (d) => d)).toEqual([d2, d1]);

      const items = [{ v: null }, { v: 2 }, { v: undefined }, { v: 1 }];
      expect(sortBy(items, 'v')).toEqual([{ v: 1 }, { v: 2 }, { v: null }, { v: undefined }]);
    });

    it('validates inputs', () => {
      expect(() => sortBy(null as unknown as number[], (x) => x)).toThrow(TypeError);
      expect(() => sortBy([1, 2], null as unknown as (x: number) => number)).toThrow(TypeError);
      expect(() => sortBy([1, 2], (x) => x, 'invalid' as 'asc')).toThrow(RangeError);
    });
  });
});
