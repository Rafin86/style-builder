// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'supabase/functions/*'],
  },
  {
    // React Native's Animated.Value lives in a ref and is read in render by design.
    rules: { 'react-hooks/refs': 'off' },
  },
]);
