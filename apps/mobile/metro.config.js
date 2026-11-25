const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

// Monorepo root and project root
const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// 1. Watch all files in monorepo, preserving all default watchFolders
config.watchFolders = [...config.watchFolders, monorepoRoot];

// 2. Resolve modules from local project and monorepo root
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(monorepoRoot, 'node_modules'),
];

module.exports = config;
