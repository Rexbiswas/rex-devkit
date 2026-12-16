import { describe, expect, it } from 'vitest';
import { CORE_MODULE_NAME, PACKAGE_NAME, PACKAGE_VERSION } from '../../src/index.js';
import { CORE_MODULE_NAME as DIRECT_CORE_MODULE_NAME } from '../../src/core/index.js';

describe('@rexbiswas/devkit foundation', () => {
  it('exports the expected package name and version constants', () => {
    expect(PACKAGE_NAME).toBe('@rexbiswas/devkit');
    expect(PACKAGE_VERSION).toBe('0.1.0');
  });

  it('exports the core module identifier from both root and core entry points', () => {
    expect(CORE_MODULE_NAME).toBe('@rexbiswas/devkit/core');
    expect(DIRECT_CORE_MODULE_NAME).toBe('@rexbiswas/devkit/core');
  });
});
