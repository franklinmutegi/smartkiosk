const { getDefaultConfig } = require('@expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Add .cjs support if needed
if (!config.resolver.sourceExts.includes('cjs')) {
  config.resolver.sourceExts.push('cjs');
}

// Optional: avoid experimental issues
config.resolver.unstable_enablePackageExports = false;

module.exports = config;
