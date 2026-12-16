# Rex DevKit (`@rexbiswas/devkit`)

**Rex DevKit** is an all-in-one, modular JavaScript and TypeScript developer toolkit designed with zero unnecessary runtime dependencies, strict type safety, and tree-shakeable ESM/CJS entry points.

> **Status:** Phase 1 — Package Foundation (`v0.1.0`). Only the package metadata and `@rexbiswas/devkit` / `@rexbiswas/devkit/core` entry points are currently exposed. Additional modules are scheduled for upcoming phases.

## Objectives

- Provide a unified, modular toolkit across common JavaScript/TypeScript development workflows.
- Support both **ESM** and **CommonJS** consumers with full **TypeScript** declarations.
- Keep optional integrations (React, database drivers, AI SDKs) decoupled from the core dependency graph.
- Enforce high code quality through strict TypeScript, automated testing, linting, and package export validation.

## Installation

```bash
npm install @rexbiswas/devkit
```

## Initial Usage (Phase 1)

```ts
import { PACKAGE_NAME, PACKAGE_VERSION } from '@rexbiswas/devkit';
import { CORE_MODULE_NAME } from '@rexbiswas/devkit/core';

console.log(`${PACKAGE_NAME}@${PACKAGE_VERSION} (${CORE_MODULE_NAME})`);
```

## Feature Roadmap

The following modules are planned in the modular architecture and will be implemented in upcoming phases:

1. **Core JavaScript Utilities** (`core`) — Array, string, object, date, number, and async helpers
2. **Security Utilities** (`security`)
3. **API Toolkit** (`api`)
4. **React Hooks** (`react`)
5. **Developer CLI** (`cli`)
6. **Debugging Utilities** (`debug`)
7. **Database Helpers** (`database`)
8. **Validation Utilities** (`validation`)
9. **UI Helpers** (`ui`)
10. **AI Utilities** (`ai`)
11. **Storage Utilities** (`storage`)
12. **File Utilities** (`file`)

## Technology Stack

- **Language:** TypeScript (strict mode, ES2022 target)
- **Runtime / CI:** Node.js 22
- **Bundler:** `tsdown` (ESM, CommonJS, `.d.ts`, source maps)
- **Testing:** Vitest + `@vitest/coverage-v8`
- **Linting & Formatting:** ESLint + `typescript-eslint` + Prettier
- **Package Validation:** `publint` + `@arethetypeswrong/cli`
- **CI:** GitHub Actions

## Development Commands

```bash
# Install dependencies
npm install

# Build ESM, CJS, and TypeScript declarations
npm run build

# Run TypeScript type checking
npm run typecheck

# Run unit tests
npm test

# Run tests with coverage
npm run test:coverage

# Lint and format checks
npm run lint
npm run format:check

# Validate package exports and TypeScript types
npm run check:package
npm run check:types
```

## Contributing

Contributions are welcome once the core foundation and Phase 2 modules open up. Please ensure all checks pass before opening a pull request:

```bash
npm run typecheck && npm test && npm run lint && npm run build && npm run check:package && npm run check:types
```

## License

MIT © 2026 [Rex Biswas](./LICENSE)
