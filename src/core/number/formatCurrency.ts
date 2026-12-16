export interface FormatCurrencyOptions extends Omit<
  Intl.NumberFormatOptions,
  'style' | 'currency'
> {
  locale?: string;
}

/**
 * Formats a finite number as a currency string using `Intl.NumberFormat`.
 *
 * @param value - Finite numeric amount.
 * @param currency - ISO 4217 currency code (e.g., `"USD"`, `"EUR"`, `"INR"`).
 * @param options - Optional locale (default `"en-US"`) and `Intl.NumberFormatOptions`.
 */
export function formatCurrency(
  value: number,
  currency: string,
  options: FormatCurrencyOptions = {},
): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RangeError('Expected a finite number as the first argument to formatCurrency().');
  }

  if (typeof currency !== 'string' || currency.trim().length === 0) {
    throw new TypeError('Expected a non-empty ISO currency code in formatCurrency().');
  }

  const { locale = 'en-US', ...intlOptions } = options;
  return new Intl.NumberFormat(locale, {
    ...intlOptions,
    style: 'currency',
    currency,
  }).format(value);
}
