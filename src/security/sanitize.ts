import { escapeHTML } from '../core/string/escapeHTML.js';
import type { NormalizeInputOptions, SanitizeStringOptions } from './types.js';

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/**
 * Normalizes a string with predictable trimming, Unicode normalization (default `'NFC'`),
 * optional whitespace collapsing, and optional lowercasing.
 *
 * Does not perform HTML escaping or XSS sanitization.
 */
export function normalizeInput(input: string, options: NormalizeInputOptions = {}): string {
  if (typeof input !== 'string') {
    throw new TypeError('Expected a string as the first argument to normalizeInput().');
  }

  const { trim = true, form = 'NFC', collapseWhitespace = false, lowercase = false } = options;

  let result = input;

  if (form !== false) {
    result = result.normalize(form);
  }

  if (trim) {
    result = result.trim();
  }

  if (collapseWhitespace) {
    result = result.replace(/\s+/gu, ' ');
  }

  if (lowercase) {
    result = result.toLowerCase();
  }

  return result;
}

/**
 * Sanitizes a plain text string by stripping dangerous control characters (null bytes, C0/DEL
 * controls while preserving `\t`, `\n`, `\r`), normalizing Unicode, trimming, and optionally
 * truncating by Unicode code points.
 *
 * This helper normalizes plain text; it does NOT escape HTML or prevent XSS in HTML contexts.
 */
export function sanitizeString(input: string, options: SanitizeStringOptions = {}): string {
  if (typeof input !== 'string') {
    throw new TypeError('Expected a string as the first argument to sanitizeString().');
  }

  const { trim = true, stripControlChars = true, normalize = 'NFC', maxLength } = options;

  if (maxLength !== undefined && (!Number.isInteger(maxLength) || maxLength < 0)) {
    throw new RangeError('Expected maxLength to be a non-negative integer in sanitizeString().');
  }

  let result = input;

  if (stripControlChars) {
    result = result.replace(CONTROL_CHARS_RE, '');
  }

  if (normalize !== false) {
    result = result.normalize(normalize);
  }

  if (trim) {
    result = result.trim();
  }

  if (maxLength !== undefined) {
    const chars = Array.from(result);
    if (chars.length > maxLength) {
      result = chars.slice(0, maxLength).join('');
    }
  }

  return result;
}

/**
 * Sanitizes untrusted text for safe plain-text interpolation inside HTML elements or quoted
 * attributes by stripping control characters, normalizing Unicode, and escaping HTML entities
 * (`&`, `<`, `>`, `"`, `'`).
 *
 * Security note: HTML entity escaping is NOT complete XSS protection for unsafe contexts such
 * as `javascript:` URLs, unquoted attributes, inline `<script>` blocks, or CSS.
 */
export function sanitizeHTMLText(input: string): string {
  if (typeof input !== 'string') {
    throw new TypeError('Expected a string as the first argument to sanitizeHTMLText().');
  }

  const cleaned = sanitizeString(input, { trim: false, stripControlChars: true, normalize: 'NFC' });
  return escapeHTML(cleaned);
}

/**
 * Strips HTML/XML-like tags (`<...>`) from a string using a linear-time parser (ReDoS-safe).
 *
 * Security note: Tag stripping is intended for plain-text extraction (e.g., previews or search
 * indexing) and is NOT a complete XSS sanitizer for untrusted HTML rendered into a DOM.
 */
export function stripHTMLTags(input: string): string {
  if (typeof input !== 'string') {
    throw new TypeError('Expected a string as the first argument to stripHTMLTags().');
  }

  if (input.length === 0) {
    return '';
  }

  let result = '';
  let inTag = false;
  let quoteChar: string | null = null;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i] as string;

    if (!inTag) {
      if (ch === '<') {
        inTag = true;
        quoteChar = null;
      } else {
        result += ch;
      }
      continue;
    }

    if (quoteChar !== null) {
      if (ch === quoteChar) {
        quoteChar = null;
      }
    } else if (ch === '"' || ch === "'") {
      quoteChar = ch;
    } else if (ch === '>') {
      inTag = false;
    }
  }

  return result;
}
