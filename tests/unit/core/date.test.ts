import { describe, expect, it } from 'vitest';
import {
  addDays,
  dateDifference,
  endOfDay,
  formatDate,
  isToday,
  isWeekend,
  startOfDay,
  subtractDays,
  timeAgo,
} from '../../../src/core/date/index.js';

describe('core/date utilities', () => {
  describe('formatDate()', () => {
    it('formats dates with Intl.DateTimeFormat and explicit UTC timezone', () => {
      const date = new Date('2026-07-15T12:00:00.000Z');
      expect(
        formatDate(date, {
          locale: 'en-US',
          year: 'numeric',
          month: 'short',
          day: '2-digit',
          timeZone: 'UTC',
        }),
      ).toBe('Jul 15, 2026');
    });

    it('throws RangeError on invalid dates', () => {
      expect(() => formatDate('not-a-date')).toThrow(RangeError);
    });
  });

  describe('timeAgo()', () => {
    it('formats past and future relative times deterministically', () => {
      const now = new Date('2026-12-16T12:00:00.000Z');
      expect(timeAgo(new Date('2026-12-16T11:55:00.000Z'), now)).toBe('5 minutes ago');
      expect(timeAgo(new Date('2026-12-18T12:00:00.000Z'), now)).toBe('in 2 days');
      expect(timeAgo(now, now)).toBe('now');
    });

    it('throws RangeError on invalid dates', () => {
      expect(() => timeAgo('invalid')).toThrow(RangeError);
    });
  });

  describe('dateDifference()', () => {
    it('computes elapsed-time differences across units', () => {
      const d1 = new Date('2026-01-01T00:00:00.000Z');
      const d2 = new Date('2026-01-04T12:00:00.000Z');
      expect(dateDifference(d1, d2, 'days')).toBe(3);
      expect(dateDifference(d2, d1, 'days')).toBe(-3);
      expect(dateDifference(d1, d2, 'hours')).toBe(84);
      expect(dateDifference(d1, d2, 'minutes')).toBe(5040);
    });

    it('throws on invalid dates or unsupported units', () => {
      expect(() => dateDifference('bad', new Date())).toThrow(RangeError);
      expect(() => dateDifference(new Date(), new Date(), 'weeks' as 'days')).toThrow(RangeError);
    });
  });

  describe('addDays() & subtractDays()', () => {
    it('handles leap years without mutating input dates', () => {
      const feb28Leap = new Date('2024-02-28T10:00:00.000Z');
      const next = addDays(feb28Leap, 1, true);
      expect(next.toISOString()).toBe('2024-02-29T10:00:00.000Z');
      expect(feb28Leap.toISOString()).toBe('2024-02-28T10:00:00.000Z');

      const back = subtractDays(next, 1, true);
      expect(back.toISOString()).toBe('2024-02-28T10:00:00.000Z');
    });

    it('validates date and integer days', () => {
      expect(() => addDays('bad', 1)).toThrow(RangeError);
      expect(() => addDays(new Date(), 1.5)).toThrow(RangeError);
      expect(() => subtractDays(new Date(), 1.5)).toThrow(RangeError);
    });
  });

  describe('isToday() & isWeekend()', () => {
    it('checks calendar day equality and weekend days in UTC', () => {
      const ref = new Date('2026-12-19T12:00:00.000Z'); // Saturday
      expect(isToday('2026-12-19T23:59:59.000Z', ref, true)).toBe(true);
      expect(isToday('2026-12-18T23:59:59.000Z', ref, true)).toBe(false);

      expect(isWeekend('2026-12-19T12:00:00.000Z', true)).toBe(true);
      expect(isWeekend('2026-12-20T12:00:00.000Z', true)).toBe(true);
      expect(isWeekend('2026-12-21T12:00:00.000Z', true)).toBe(false);
    });

    it('throws RangeError on invalid dates', () => {
      expect(() => isToday('bad')).toThrow(RangeError);
      expect(() => isWeekend('bad')).toThrow(RangeError);
    });
  });

  describe('startOfDay() & endOfDay()', () => {
    it('returns start and end of day in UTC without mutating input', () => {
      const input = new Date('2026-06-15T14:32:10.123Z');
      expect(startOfDay(input, true).toISOString()).toBe('2026-06-15T00:00:00.000Z');
      expect(endOfDay(input, true).toISOString()).toBe('2026-06-15T23:59:59.999Z');
      expect(input.toISOString()).toBe('2026-06-15T14:32:10.123Z');
    });

    it('throws RangeError on invalid dates', () => {
      expect(() => startOfDay('bad')).toThrow(RangeError);
      expect(() => endOfDay('bad')).toThrow(RangeError);
    });
  });
});
