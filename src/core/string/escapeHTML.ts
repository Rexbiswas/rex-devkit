const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/**
 * Escapes the five core HTML special characters (`&`, `<`, `>`, `"`, `'`) into HTML entities.
 *
 * Security note: HTML entity escaping is intended for plain text interpolation inside HTML
 * elements or quoted attributes. It is NOT a complete XSS protection mechanism for unsafe contexts
 * such as `href="javascript:..."`, unquoted attributes, inline `<script>` blocks, or CSS.
 */
export function escapeHTML(str: string): string {
  if (typeof str !== 'string') {
    throw new TypeError('Expected a string as the first argument to escapeHTML().');
  }

  return str.replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch] ?? ch);
}
