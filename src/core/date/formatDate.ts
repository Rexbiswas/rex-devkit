export type DateInput = Date | number | string;

export interface FormatDateOptions extends Intl.DateTimeFormatOptions {
  locale?: string;
}

function toValidDate(input: DateInput, fnName: string): Date {
  const date = input instanceof Date ? new Date(input.getTime()) : new Date(input);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Invalid date provided to ${fnName}().`);
  }
  return date;
}

/**
 * Formats a date using the native `Intl.DateTimeFormat` API.
 *
 * Timezone behavior: uses `options.timeZone` when provided; otherwise uses the runtime's
 * local timezone. Pass `timeZone: 'UTC'` for deterministic cross-environment output.
 */
export function formatDate(input: DateInput, options: FormatDateOptions = {}): string {
  const date = toValidDate(input, 'formatDate');
  const { locale = 'en-US', ...intlOptions } = options;

  const resolvedOptions: Intl.DateTimeFormatOptions =
    Object.keys(intlOptions).length > 0
      ? intlOptions
      : { year: 'numeric', month: 'short', day: '2-digit' };

  return new Intl.DateTimeFormat(locale, resolvedOptions).format(date);
}
