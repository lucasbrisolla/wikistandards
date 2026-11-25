import js from '@eslint/js';
import globals from 'globals';
import html from 'eslint-plugin-html';

export default [
  { ignores: ['node_modules/**', 'normas/**'] },
  js.configs.recommended,
  // JavaScript embutido no index.html (roda no navegador; Docsify expõe window.$docsify)
  {
    files: ['**/*.html'],
    plugins: { html },
    languageOptions: { sourceType: 'script', globals: { ...globals.browser, Docsify: 'readonly' } },
  },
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
