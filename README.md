# Rex DevKit (`@rexbiswas/devkit`)

**Rex DevKit** is an all-in-one, modular JavaScript and TypeScript developer toolkit designed with zero runtime dependencies, strict type safety, and tree-shakeable ESM/CJS entry points.

> **Status:** Phase 2 — Core Utilities Engine (`v0.2.0`). The 7 core utility modules are implemented and exported from `@rexbiswas/devkit` and `@rexbiswas/devkit/core`. Additional modules (security, validation, API, React, CLI, etc.) are scheduled for upcoming phases.

## Installation

```bash
npm install @rexbiswas/devkit
```

## Usage

```ts
import {
  unique,
  slugify,
  deepClone,
  formatDate,
  clamp,
  sleep,
  generateUUID,
} from '@rexbiswas/devkit';

// Or import directly from the core subpath:
import { chunk, debounce, retry } from '@rexbiswas/devkit/core';

const items = unique([1, 2, 2, 3]); // [1, 2, 3]
const slug = slugify('Rex DevKit Engine!'); // 'rex-devkit-engine'
const copy = deepClone({ ok: true });
const bounded = clamp(15, 0, 10); // 10
const id = generateUUID();
```

## Implemented Core Modules (`v0.2.0`)

| Module     | Functions                                                                                                                            | Documentation                                |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------- |
| **Array**  | `unique`, `chunk`, `groupBy`, `flatten`, `shuffle`, `difference`, `intersection`, `compact`, `partition`, `sortBy`                   | [docs/core/array.md](./docs/core/array.md)   |
| **String** | `capitalize`, `camelCase`, `kebabCase`, `snakeCase`, `slugify`, `truncate`, `reverse`, `wordCount`, `escapeHTML`, `removeWhitespace` | [docs/core/string.md](./docs/core/string.md) |
| **Object** | `deepClone`, `deepMerge`, `pick`, `omit`, `get`, `set`, `has`, `isEmpty`, `deepEqual`, `flattenObject`                               | [docs/core/object.md](./docs/core/object.md) |
| **Date**   | `formatDate`, `timeAgo`, `dateDifference`, `addDays`, `subtractDays`, `isToday`, `isWeekend`, `startOfDay`, `endOfDay`               | [docs/core/date.md](./docs/core/date.md)     |
| **Number** | `clamp`, `round`, `randomNumber`, `percentage`, `average`, `sum`, `min`, `max`, `formatNumber`, `formatCurrency`                     | [docs/core/number.md](./docs/core/number.md) |
| **Async**  | `sleep`, `debounce`, `throttle`, `retry`, `timeout`, `promiseAllSettled`, `withTimeout`, `createQueue`                               | [docs/core/async.md](./docs/core/async.md)   |
| **ID**     | `generateId`, `generateUUID`, `generateNanoId`, `generateShortId`                                                                    | [docs/core/id.md](./docs/core/id.md)         |

## Feature Roadmap

The following modules are planned for upcoming phases:

- Security & Validation Utilities (Phase 3)
- API Toolkit, React Hooks, Developer CLI, Debugging, Database, UI, AI, Storage, and File Utilities

## Development Commands

```bash
npm install
npm run build
npm run typecheck
npm test
npm run test:coverage
npm run lint
npm run format:check
npm run check:package
npm run check:types
```

## License

MIT © 2026 [Rex Biswas](./LICENSE)
