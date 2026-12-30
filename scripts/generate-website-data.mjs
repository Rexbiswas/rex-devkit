#!/usr/bin/env node
/* global console */
/**
 * Automated Package Metadata Generator for Rex DevKit (@rexbiswas/devkit)
 * Uses the TypeScript Compiler API (typescript) to extract verified public exports,
 * signatures, parameters, return types, JSDoc summaries, and changelog entries.
 *
 * Output: website-data/{package,modules,api,versions,changelog}.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT_DIR, 'website-data');

const pkgJson = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
const tsconfigRaw = ts.readConfigFile(path.join(ROOT_DIR, 'tsconfig.json'), ts.sys.readFile);
const parsedConfig = ts.parseJsonConfigFileContent(tsconfigRaw.config, ts.sys, ROOT_DIR);

const program = ts.createProgram({
  rootNames: parsedConfig.fileNames,
  options: parsedConfig.options,
});
const checker = program.getTypeChecker();

const rootEntryFile = path.join(ROOT_DIR, 'src', 'index.ts');
const coreEntryFile = path.join(ROOT_DIR, 'src', 'core', 'index.ts');
const securityEntryFile = path.join(ROOT_DIR, 'src', 'security', 'index.ts');
const validationEntryFile = path.join(ROOT_DIR, 'src', 'validation', 'index.ts');

const rootSource = program.getSourceFile(rootEntryFile);
const coreSource = program.getSourceFile(coreEntryFile);
const securitySource = program.getSourceFile(securityEntryFile);
const validationSource = program.getSourceFile(validationEntryFile);

if (!rootSource || !coreSource || !securitySource || !validationSource) {
  throw new Error(
    'Could not resolve src/index.ts, src/core/index.ts, src/security/index.ts, or src/validation/index.ts in TypeScript program',
  );
}

function getExportsMap(sourceFile) {
  const symbol = checker.getSymbolAtLocation(sourceFile);
  if (!symbol) return [];
  return checker.getExportsOfModule(symbol);
}

function resolveAliasedSymbol(sym) {
  return sym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym) : sym;
}

function inferSubmoduleFromPath(filePath) {
  const normalized = filePath.replace(/\\/g, '/');
  const coreMatch = normalized.match(/\/src\/core\/([^/]+)\//);
  if (coreMatch) return coreMatch[1];
  if (normalized.includes('/src/security/')) return 'security';
  if (normalized.includes('/src/validation/')) return 'validation';
  if (normalized.includes('/src/shared/')) return 'shared';
  return 'root';
}

function inferBrowserCompatibility(filePath) {
  const sourceText = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : '';
  const usesNodeBuiltins = /\bfrom\s+['"]node:|require\(['"]node:/.test(sourceText);
  return !usesNodeBuiltins;
}

const coreExportNames = new Set(getExportsMap(coreSource).map((s) => s.getName()));
const securityExportNames = new Set(getExportsMap(securitySource).map((s) => s.getName()));
const validationExportNames = new Set(getExportsMap(validationSource).map((s) => s.getName()));
const rootExports = getExportsMap(rootSource);

function resolveSubpathImport(name) {
  if (coreExportNames.has(name)) return '@rexbiswas/devkit/core';
  if (securityExportNames.has(name)) return '@rexbiswas/devkit/security';
  if (validationExportNames.has(name)) return '@rexbiswas/devkit/validation';
  return null;
}

const apiEntries = [];
const typeEntries = [];

for (const exp of rootExports) {
  const name = exp.getName();
  const resolved = resolveAliasedSymbol(exp);
  const decls = resolved.getDeclarations() ?? [];
  const primaryDecl = decls[0];
  if (!primaryDecl) continue;

  const declFile = primaryDecl.getSourceFile().fileName;
  const moduleGroup = inferSubmoduleFromPath(declFile);
  const subpathImport = resolveSubpathImport(name);
  const importPath = subpathImport ?? '@rexbiswas/devkit';
  const rootImportPath = '@rexbiswas/devkit';
  const docComment = ts.displayPartsToString(resolved.getDocumentationComment(checker)).trim();

  // Type-only exports (interfaces, type aliases)
  if (ts.isInterfaceDeclaration(primaryDecl) || ts.isTypeAliasDeclaration(primaryDecl)) {
    typeEntries.push({
      name,
      kind: ts.isInterfaceDeclaration(primaryDecl) ? 'interface' : 'type',
      module: moduleGroup,
      importPath,
      description: docComment || null,
    });
    continue;
  }

  const symbolType = checker.getTypeOfSymbolAtLocation(resolved, primaryDecl);
  const callSigs = symbolType.getCallSignatures();

  if (callSigs.length > 0) {
    const sig = callSigs[0];
    const signatureStr = checker.signatureToString(
      sig,
      primaryDecl,
      ts.TypeFormatFlags.NoTruncation,
    );
    const parameters = sig.getParameters().map((paramSym) => {
      const paramDecl = paramSym.valueDeclaration ?? paramSym.getDeclarations()?.[0];
      const paramType = paramDecl
        ? checker.typeToString(
            checker.getTypeOfSymbolAtLocation(paramSym, paramDecl),
            paramDecl,
            ts.TypeFormatFlags.NoTruncation,
          )
        : 'unknown';
      const optional = Boolean(
        paramDecl &&
        ts.isParameter(paramDecl) &&
        (paramDecl.questionToken || paramDecl.initializer),
      );
      return {
        name: paramSym.getName(),
        type: paramType,
        optional,
      };
    });
    const returnType = checker.typeToString(
      sig.getReturnType(),
      primaryDecl,
      ts.TypeFormatFlags.NoTruncation,
    );

    apiEntries.push({
      name,
      kind: 'function',
      module: moduleGroup,
      importPath: rootImportPath,
      subpathImport,
      signature: `${name}${signatureStr}`,
      parameters,
      returnType,
      description: docComment || null,
      browserCompatible: inferBrowserCompatibility(declFile),
      status: 'implemented',
    });
  } else if (ts.isClassDeclaration(primaryDecl)) {
    apiEntries.push({
      name,
      kind: 'class',
      module: moduleGroup,
      importPath: rootImportPath,
      subpathImport,
      signature: `class ${name}`,
      parameters: [],
      returnType: name,
      description: docComment || null,
      browserCompatible: inferBrowserCompatibility(declFile),
      status: 'implemented',
    });
  } else {
    const valType = checker.typeToString(symbolType, primaryDecl, ts.TypeFormatFlags.NoTruncation);
    apiEntries.push({
      name,
      kind: 'constant',
      module: moduleGroup,
      importPath: rootImportPath,
      subpathImport,
      signature: `const ${name}: ${valType}`,
      parameters: [],
      returnType: valType,
      description: docComment || null,
      browserCompatible: true,
      status: 'implemented',
    });
  }
}

// Parse CHANGELOG.md
function parseChangelog(mdText) {
  const releases = [];
  let current = null;
  let currentSection = null;

  for (const rawLine of mdText.split(/\r?\n/)) {
    const line = rawLine.trim();
    const versionMatch = line.match(/^##\s+\[([^\]]+)\](?:\s*-\s*(.+))?$/);
    if (versionMatch) {
      if (current) releases.push(current);
      current = {
        version: versionMatch[1],
        date: versionMatch[2]?.trim() || null,
        sections: {},
      };
      currentSection = null;
      continue;
    }
    const secMatch = line.match(/^###\s+(.+)$/);
    if (secMatch && current) {
      currentSection = secMatch[1].trim();
      if (!current.sections[currentSection]) current.sections[currentSection] = [];
      continue;
    }
    if (line.startsWith('- ') && current) {
      const targetSec = currentSection || 'Notes';
      if (!current.sections[targetSec]) current.sections[targetSec] = [];
      current.sections[targetSec].push(line.slice(2).trim());
    }
  }
  if (current) releases.push(current);
  return releases;
}

const changelogText = fs.readFileSync(path.join(ROOT_DIR, 'CHANGELOG.md'), 'utf8');
const releases = parseChangelog(changelogText);

// Discover top-level modules under src/
const srcSubdirs = fs
  .readdirSync(path.join(ROOT_DIR, 'src'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== 'shared')
  .map((d) => d.name);

const CORE_SUBMODULE_ORDER = ['array', 'string', 'object', 'date', 'number', 'async', 'id'];
const coreSubmodules = CORE_SUBMODULE_ORDER.map((subId) => {
  const fns = apiEntries.filter((e) => e.module === subId && e.kind === 'function');
  return {
    id: subId,
    name: subId.charAt(0).toUpperCase() + subId.slice(1),
    importPath: '@rexbiswas/devkit',
    subpathImport: '@rexbiswas/devkit/core',
    status: fns.length > 0 ? 'implemented' : 'planned',
    functionCount: fns.length,
    functions: fns.map((f) => f.name),
  };
});

const topLevelModules = srcSubdirs.map((dir) => {
  if (dir === 'core') {
    return {
      id: 'core',
      name: 'Core JavaScript Utilities',
      status: 'implemented',
      importPath: '@rexbiswas/devkit/core',
      submodules: coreSubmodules,
    };
  }
  if (dir === 'security' || dir === 'validation') {
    const fns = apiEntries.filter((e) => e.module === dir && e.kind === 'function');
    return {
      id: dir,
      name: dir === 'security' ? 'Security Utilities' : 'Validation Utilities',
      status: 'implemented',
      importPath: `@rexbiswas/devkit/${dir}`,
      functionCount: fns.length,
      functions: fns.map((f) => f.name),
      submodules: [],
    };
  }
  const hasFiles = fs.readdirSync(path.join(ROOT_DIR, 'src', dir)).length > 0;
  return {
    id: dir,
    name: dir.charAt(0).toUpperCase() + dir.slice(1),
    status: hasFiles ? 'implemented' : 'planned',
    importPath: null,
    submodules: [],
  };
});

fs.mkdirSync(OUT_DIR, { recursive: true });

const writeJson = (fileName, data) => {
  fs.writeFileSync(path.join(OUT_DIR, fileName), JSON.stringify(data, null, 2) + '\n', 'utf8');
};

writeJson('package.json', {
  _generated: true,
  _source: '@rexbiswas/devkit',
  name: pkgJson.name,
  version: pkgJson.version,
  description: pkgJson.description,
  author: pkgJson.author,
  license: pkgJson.license,
  nodeEngine: pkgJson.engines?.node ?? '>=20.0.0',
  exports: Object.keys(pkgJson.exports ?? {}),
  githubUrl: 'https://github.com/Rexbiswas/rex-devkit',
  npmUrl: `https://www.npmjs.com/package/${pkgJson.name}`,
  installCommands: {
    npm: `npm i ${pkgJson.name}`,
    pnpm: `pnpm add ${pkgJson.name}`,
    bun: `bun add ${pkgJson.name}`,
  },
});

writeJson('modules.json', {
  _generated: true,
  version: pkgJson.version,
  modules: topLevelModules,
  coreSubmodules,
});

writeJson('api.json', {
  _generated: true,
  version: pkgJson.version,
  functionCount: apiEntries.filter((e) => e.kind === 'function').length,
  entries: apiEntries,
  types: typeEntries,
});

writeJson('versions.json', {
  _generated: true,
  latest: pkgJson.version,
  latestTag: `v${pkgJson.version}`,
  versions: releases.map((r) => ({
    version: r.version,
    tag: `v${r.version}`,
    date: r.date,
    githubReleaseUrl: `https://github.com/Rexbiswas/rex-devkit/releases/tag/v${r.version}`,
    npmUrl: `https://www.npmjs.com/package/${pkgJson.name}/v/${r.version}`,
  })),
});

writeJson('changelog.json', {
  _generated: true,
  latest: pkgJson.version,
  releases,
});

console.log(
  `Generated website-data for ${pkgJson.name}@${pkgJson.version}: ${apiEntries.length} API entries, ${typeEntries.length} types, ${releases.length} releases.`,
);
