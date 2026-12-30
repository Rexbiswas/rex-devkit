export type UnicodeNormalizationForm = 'NFC' | 'NFD' | 'NFKC' | 'NFKD';

export interface NormalizeInputOptions {
  /** Trim leading and trailing whitespace (default `true`). */
  trim?: boolean;
  /** Unicode normalization form (default `'NFC'`, or `false` to skip). */
  form?: UnicodeNormalizationForm | false;
  /** Collapse consecutive whitespace runs into a single space (default `false`). */
  collapseWhitespace?: boolean;
  /** Convert the normalized string to lowercase (default `false`). */
  lowercase?: boolean;
}

export interface SanitizeStringOptions {
  /** Trim leading and trailing whitespace (default `true`). */
  trim?: boolean;
  /** Strip ASCII C0/DEL control characters except tab, LF, and CR (default `true`). */
  stripControlChars?: boolean;
  /** Unicode normalization form (default `'NFC'`, or `false` to skip). */
  normalize?: UnicodeNormalizationForm | false;
  /** Optional maximum length in Unicode code points. */
  maxLength?: number;
}
