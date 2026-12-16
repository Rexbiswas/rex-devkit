const assert = require('node:assert/strict');
const {
  PACKAGE_NAME,
  PACKAGE_VERSION,
  clamp,
  deepClone,
  generateUUID,
  slugify,
  unique,
} = require('../../dist/index.cjs');
const { CORE_MODULE_NAME, chunk } = require('../../dist/core/index.cjs');

assert.equal(PACKAGE_NAME, '@rexbiswas/devkit');
assert.equal(PACKAGE_VERSION, '0.2.0');
assert.equal(CORE_MODULE_NAME, '@rexbiswas/devkit/core');
assert.deepEqual(unique([1, 2, 2, 3]), [1, 2, 3]);
assert.deepEqual(chunk([1, 2, 3, 4], 2), [
  [1, 2],
  [3, 4],
]);
assert.equal(slugify('Rex DevKit CJS'), 'rex-devkit-cjs');
assert.deepEqual(deepClone({ ok: true }), { ok: true });
assert.equal(clamp(20, 0, 10), 10);
assert.match(generateUUID(), /^[0-9a-f-]{36}$/i);

console.log('CommonJS consumer verification passed.');
