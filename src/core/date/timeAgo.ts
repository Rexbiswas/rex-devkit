import type { DateInput } from './formatDate.js';

function toValidDate(input: DateInput): Date {
  const date = input instanceof Date ? new Date(input.getTime()) : new Date(input);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError('Invalid date provided to timeAgo().');
  }
  return date;
}

const UNITS: readonly { unit: Intl.RelativeTimeFormatUnit; seconds: number }[] = [
  { unit: 'year', seconds: 31_536_000 },
  { unit: 'month', seconds: 2_592_000 },
  { unit: 'day', seconds: 86_400 },
  { unit: 'hour', seconds: 3_600 },
  { unit: 'minute', seconds: 60 },
  { unit: 'second', seconds: 1 },
];

/**
 * Formats the relative elapsed time between `input` and `now` (default current time)
 * using `Intl.RelativeTimeFormat`.
 *
 * Supports both past (e.g. `"5 minutes ago"`) and future (e.g. `"in 2 days"`) dates.
 */
export function timeAgo(input: DateInput, now: DateInput = new Date(), locale = 'en'): string {
  const targetDate = toValidDate(input);
  const referenceDate = toValidDate(now);
  const diffSeconds = Math.round((targetDate.getTime() - referenceDate.getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  if (Math.abs(diffSeconds) < 1) {
    return rtf.format(0, 'second');
  }

  for (const { unit, seconds } of UNITS) {
    if (Math.abs(diffSeconds) >= seconds || unit === 'second') {
      const value = Math.trunc(diffSeconds / seconds);
      return rtf.format(value, unit);
    }
  }

  return rtf.format(0, 'second');
}
