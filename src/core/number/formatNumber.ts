export interface FormatNumberOptions extends Intl.NumberFormatOptions {
  locale?: string;
}

/**
 * Formats a finite number using `Intl.NumberFormat` (default locale `"en-US"`).
 */
export function formatNumber(value: number, options: FormatNumberOptions = {}): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RangeError('Expected a finite number as the first argument to formatNumber().');
  }

  const { locale = 'en-US', ...intlOptions } = options;
  return new Intl.NumberFormat(locale, intlOptions).format(value);
}
