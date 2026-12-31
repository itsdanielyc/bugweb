import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'test-results', 'playwright-report'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    // Bugs stand alone: pages place them, core knows nothing about them.
    files: ['src/core/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: ['**/bugs/*', '**/pages/*'] }] },
  },
  {
    files: ['src/bugs/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: ['**/pages/*'] }] },
  },
  {
    // The site only pretends to be broken: nothing leaves the visitor's browser.
    files: ['src/**/*.ts'],
    rules: {
      'no-alert': 'error',
      'no-restricted-globals': ['error', 'fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource'],
    },
  },
);
