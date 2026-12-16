import { describe, expect, it } from 'vitest';
import {
  camelCase,
  capitalize,
  escapeHTML,
  kebabCase,
  removeWhitespace,
  reverse,
  slugify,
  snakeCase,
  truncate,
  wordCount,
} from '../../../src/core/string/index.js';

describe('core/string utilities', () => {
  describe('capitalize()', () => {
    it('capitalizes first character and lowercases rest by default', () => {
      expect(capitalize('hELLO world')).toBe('Hello world');
      expect(capitalize('hELLO world', false)).toBe('HELLO world');
      expect(capitalize('über')).toBe('Über');
      expect(capitalize('')).toBe('');
    });

    it('throws on non-string input', () => {
      expect(() => capitalize(123 as unknown as string)).toThrow(TypeError);
    });
  });

  describe('camelCase()', () => {
    it('converts various delimiters and casings to camelCase', () => {
      expect(camelCase('hello-world_test fooBar')).toBe('helloWorldTestFooBar');
      expect(camelCase('PascalCaseValue')).toBe('pascalCaseValue');
      expect(camelCase('  --already_camel-- ')).toBe('alreadyCamel');
      expect(camelCase('')).toBe('');
      expect(camelCase('   ')).toBe('');
    });

    it('throws on non-string input', () => {
      expect(() => camelCase(null as unknown as string)).toThrow(TypeError);
    });
  });

  describe('kebabCase()', () => {
    it('converts strings to kebab-case', () => {
      expect(kebabCase('helloWorld_foo bar')).toBe('hello-world-foo-bar');
      expect(kebabCase('HTTPServerError')).toBe('http-server-error');
      expect(kebabCase('')).toBe('');
      expect(kebabCase('   ')).toBe('');
    });

    it('throws on non-string input', () => {
      expect(() => kebabCase(null as unknown as string)).toThrow(TypeError);
    });
  });

  describe('snakeCase()', () => {
    it('converts strings to snake_case', () => {
      expect(snakeCase('helloWorld-foo bar')).toBe('hello_world_foo_bar');
      expect(snakeCase('APIKeyID')).toBe('api_key_id');
      expect(snakeCase('')).toBe('');
      expect(snakeCase('   ')).toBe('');
    });

    it('throws on non-string input', () => {
      expect(() => snakeCase(undefined as unknown as string)).toThrow(TypeError);
    });
  });

  describe('slugify()', () => {
    it('generates predictable URL slugs with diacritic normalization', () => {
      expect(slugify('Hello, World! 2026')).toBe('hello-world-2026');
      expect(slugify('Crème Brûlée & Café')).toBe('creme-brulee-cafe');
      expect(slugify('  --Hello___World--  ')).toBe('hello-world');
      expect(slugify('Hello World', '_')).toBe('hello_world');
      expect(slugify('')).toBe('');
      expect(slugify('   ')).toBe('');
    });

    it('validates arguments', () => {
      expect(() => slugify(123 as unknown as string)).toThrow(TypeError);
      expect(() => slugify('hello', '')).toThrow(TypeError);
    });
  });

  describe('truncate()', () => {
    it('truncates by code points and supports custom suffix', () => {
      expect(truncate('Hello World', 20)).toBe('Hello World');
      expect(truncate('Hello World', 8)).toBe('Hello...');
      expect(truncate('Hello World', 8, '…')).toBe('Hello W…');
      expect(truncate('🚀🔥✨🎉', 3, '…')).toBe('🚀🔥…');
      expect(truncate('Hello', 2, '...')).toBe('..');
      expect(truncate('Hello', 0)).toBe('');
      expect(truncate('', 5)).toBe('');
    });

    it('validates arguments', () => {
      expect(() => truncate(null as unknown as string, 5)).toThrow(TypeError);
      expect(() => truncate('hi', -1)).toThrow(RangeError);
      expect(() => truncate('hi', 1.5)).toThrow(RangeError);
      expect(() => truncate('hi', 5, null as unknown as string)).toThrow(TypeError);
    });
  });

  describe('reverse()', () => {
    it('reverses ASCII and Unicode strings without corrupting surrogate pairs', () => {
      expect(reverse('abc')).toBe('cba');
      expect(reverse('🚀a🔥')).toBe('🔥a🚀');
      expect(reverse('')).toBe('');
    });

    it('throws on non-string input', () => {
      expect(() => reverse(123 as unknown as string)).toThrow(TypeError);
    });
  });

  describe('wordCount()', () => {
    it('counts words accurately and handles empty/whitespace strings', () => {
      expect(wordCount('hello world\nfrom\tdevkit')).toBe(4);
      expect(wordCount('  single  ')).toBe(1);
      expect(wordCount('')).toBe(0);
      expect(wordCount('   \n\t  ')).toBe(0);
    });

    it('throws on non-string input', () => {
      expect(() => wordCount(null as unknown as string)).toThrow(TypeError);
    });
  });

  describe('escapeHTML()', () => {
    it('escapes &, <, >, ", and single quote', () => {
      expect(escapeHTML(`<div class="a" data-x='b'>5 & 3</div>`)).toBe(
        '&lt;div class=&quot;a&quot; data-x=&#39;b&#39;&gt;5 &amp; 3&lt;/div&gt;',
      );
      expect(escapeHTML('')).toBe('');
    });

    it('throws on non-string input', () => {
      expect(() => escapeHTML(123 as unknown as string)).toThrow(TypeError);
    });
  });

  describe('removeWhitespace()', () => {
    it('removes all spaces, tabs, newlines, and Unicode spaces', () => {
      expect(removeWhitespace(' a \t b \n c \u00A0 d ')).toBe('abcd');
      expect(removeWhitespace('   ')).toBe('');
      expect(removeWhitespace('')).toBe('');
    });

    it('throws on non-string input', () => {
      expect(() => removeWhitespace(null as unknown as string)).toThrow(TypeError);
    });
  });
});
