import { describe, expect, it } from 'vitest';
import {
  average,
  clamp,
  formatCurrency,
  formatNumber,
  max,
  min,
  percentage,
  randomNumber,
  round,
  sum,
} from '../../../src/core/number/index.js';

describe('core/number utilities', () => {
  describe('clamp()', () => {
    it('clamps numbers within [min, max]', () => {
      expect(clamp(5, 0, 10)).toBe(5);
      expect(clamp(-5, 0, 10)).toBe(0);
      expect(clamp(15, 0, 10)).toBe(10);
    });

    it('throws RangeError on invalid bounds or non-finite inputs', () => {
      expect(() => clamp(5, 10, 0)).toThrow(RangeError);
      expect(() => clamp(Number.NaN, 0, 10)).toThrow(RangeError);
      expect(() => clamp(Infinity, 0, 10)).toThrow(RangeError);
    });
  });

  describe('round()', () => {
    it('rounds to configurable decimal places avoiding common float artifacts', () => {
      expect(round(1.005, 2)).toBe(1.01);
      expect(round(3.14159, 3)).toBe(3.142);
      expect(round(4.6)).toBe(5);
      expect(Object.is(round(-0.001, 2), 0)).toBe(true);
    });

    it('throws RangeError on non-finite values or invalid precision', () => {
      expect(() => round(Number.NaN)).toThrow(RangeError);
      expect(() => round(1.5, -1)).toThrow(RangeError);
      expect(() => round(1.5, 16)).toThrow(RangeError);
    });
  });

  describe('randomNumber()', () => {
    it('generates floats and integers within bounds', () => {
      for (let i = 0; i < 20; i++) {
        const f = randomNumber(1, 5);
        expect(f).toBeGreaterThanOrEqual(1);
        expect(f).toBeLessThan(5);

        const n = randomNumber(1, 5, true);
        expect(Number.isInteger(n)).toBe(true);
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(5);
      }
    });

    it('throws RangeError on invalid bounds or impossible integer range', () => {
      expect(() => randomNumber(10, 5)).toThrow(RangeError);
      expect(() => randomNumber(0, Infinity)).toThrow(RangeError);
      expect(() => randomNumber(1.2, 1.8, true)).toThrow(RangeError);
    });
  });

  describe('percentage()', () => {
    it('calculates percentage with configurable precision', () => {
      expect(percentage(25, 200)).toBe(12.5);
      expect(percentage(1, 3, 2)).toBe(33.33);
    });

    it('throws RangeError on zero total or non-finite values', () => {
      expect(() => percentage(10, 0)).toThrow(RangeError);
      expect(() => percentage(Number.NaN, 100)).toThrow(RangeError);
    });
  });

  describe('sum(), average(), min(), max()', () => {
    it('computes aggregate values accurately', () => {
      expect(sum([1, 2, 3, 4])).toBe(10);
      expect(sum([])).toBe(0);
      expect(average([2, 4, 6])).toBe(4);
      expect(min([3, -1, 5])).toBe(-1);
      expect(max([3, -1, 5])).toBe(5);
    });

    it('rejects empty arrays (except sum), non-arrays, NaN, and Infinity', () => {
      expect(() => average([])).toThrow(RangeError);
      expect(() => min([])).toThrow(RangeError);
      expect(() => max([])).toThrow(RangeError);
      expect(() => sum([1, Number.NaN])).toThrow(RangeError);
      expect(() => sum([1, Infinity])).toThrow(RangeError);
      expect(() => average([1, Number.NaN])).toThrow(RangeError);
      expect(() => min([1, Infinity])).toThrow(RangeError);
      expect(() => max([1, -Infinity])).toThrow(RangeError);
      expect(() => sum(null as unknown as number[])).toThrow(TypeError);
    });
  });

  describe('formatNumber() & formatCurrency()', () => {
    it('formats numbers and currencies via Intl.NumberFormat', () => {
      expect(formatNumber(1234567.89, { locale: 'en-US' })).toBe('1,234,567.89');
      expect(formatCurrency(99.5, 'USD', { locale: 'en-US' })).toBe('$99.50');
    });

    it('validates inputs', () => {
      expect(() => formatNumber(Number.NaN)).toThrow(RangeError);
      expect(() => formatCurrency(Infinity, 'USD')).toThrow(RangeError);
      expect(() => formatCurrency(10, '')).toThrow(TypeError);
    });
  });
});
