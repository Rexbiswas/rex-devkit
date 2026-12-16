import { describe, expect, it } from 'vitest';
import {
  CORE_MODULE_NAME,
  PACKAGE_NAME,
  PACKAGE_VERSION,
  clamp,
  deepClone,
  generateUUID,
  sleep,
  slugify,
  unique,
} from '../../src/index.js';
import { CORE_MODULE_NAME as DIRECT_CORE_MODULE_NAME, chunk } from '../../src/core/index.js';

describe('@rexbiswas/devkit foundation', () => {
  it('exports the expected package name and version constants', () => {
    expect(PACKAGE_NAME).toBe('@rexbiswas/devkit');
    expect(PACKAGE_VERSION).toBe('0.2.1');
  });

  it('exports the core module identifier and utilities from root and core entry points', () => {
    expect(CORE_MODULE_NAME).toBe('@rexbiswas/devkit/core');
    expect(DIRECT_CORE_MODULE_NAME).toBe('@rexbiswas/devkit/core');
    expect(unique([1, 1, 2])).toEqual([1, 2]);
    expect(chunk([1, 2, 3], 2)).toEqual([[1, 2], [3]]);
    expect(slugify('Rex DevKit')).toBe('rex-devkit');
    expect(deepClone({ ok: true })).toEqual({ ok: true });
    expect(clamp(15, 0, 10)).toBe(10);
    expect(typeof sleep).toBe('function');
    expect(generateUUID()).toMatch(/^[0-9a-f-]{36}$/i);
  });
});
