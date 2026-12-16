# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.1] - 2026-12-16

### Changed

- Patch version bump to `0.2.1` for initial public npm release (resolving staged `0.2.0` conflict).

## [0.2.0] - 2026-12-16

### Added

- **Phase 2 — Core Utilities Engine** across 7 modular, zero-dependency sub-modules:
  - `core/array`: `unique`, `chunk`, `groupBy`, `flatten`, `shuffle`, `difference`, `intersection`, `compact`, `partition`, `sortBy`
  - `core/string`: `capitalize`, `camelCase`, `kebabCase`, `snakeCase`, `slugify`, `truncate`, `reverse`, `wordCount`, `escapeHTML`, `removeWhitespace`
  - `core/object`: `deepClone`, `deepMerge`, `pick`, `omit`, `get`, `set`, `has`, `isEmpty`, `deepEqual`, `flattenObject`
  - `core/date`: `formatDate`, `timeAgo`, `dateDifference`, `addDays`, `subtractDays`, `isToday`, `isWeekend`, `startOfDay`, `endOfDay`
  - `core/number`: `clamp`, `round`, `randomNumber`, `percentage`, `average`, `sum`, `min`, `max`, `formatNumber`, `formatCurrency`
  - `core/async`: `sleep`, `debounce`, `throttle`, `retry`, `timeout`, `TimeoutError`, `promiseAllSettled`, `withTimeout`, `createQueue`
  - `core/id`: `generateId`, `generateUUID`, `generateNanoId`, `generateShortId`
- Comprehensive unit test suites and API documentation under `docs/core/`.

## [0.1.0] - 2026-12-16

### Added

- Initial Phase 1 foundation for `@rexbiswas/devkit`.
- Modular directory architecture for core and upcoming toolkit modules.
- TypeScript strict configuration, `tsdown` ESM/CJS/DTS build pipeline, and conditional exports for `.` and `./core`.
- Vitest testing setup with `@vitest/coverage-v8` and foundation unit tests.
- ESLint flat config, Prettier formatting, `publint`, and `@arethetypeswrong/cli` validation scripts.
- GitHub Actions CI workflow for Node.js 22.
