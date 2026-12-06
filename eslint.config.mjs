import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['node_modules/**', 'normas/**', 'tools/**'] },
  js.configs.recommended,
  // Script do site (navegador; Docsify expõe window.$docsify)
  {
    files: ['assets/**/*.js'],
    languageOptions: { sourceType: 'script', globals: { ...globals.browser, Docsify: 'readonly' } },
  },
  // Scripts de manutenção (Node, ESM)
  {
    files: ['scripts/**/*.mjs', 'eslint.config.mjs'],
    languageOptions: { sourceType: 'module', globals: globals.node },
  },
];
