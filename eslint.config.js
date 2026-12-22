// @ts-check
import js from '@eslint/js';
import angular from 'angular-eslint';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const CONTEXTS = ['identity', 'cash-flow', 'investments', 'market-data'];

/**
 * Dependency rule (ARCHITECTURE.md): a context may import only its own files and `shared/`.
 * Contexts talk to each other through events, never through imports.
 */
const contextBoundaries = CONTEXTS.map((context) => ({
  files: [`apps/api/src/contexts/${context}/**/*.ts`],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            regex: `(^|/)(${CONTEXTS.filter((c) => c !== context).join('|')})(/|$)`,
            message: `The ${context} context must not import another context. Publish or subscribe to a domain event instead (docs/bc-map.md).`,
          },
          {
            regex: '(^|/)app(\\.js)?$',
            message: 'Contexts must not import the composition root (app.ts).',
          },
        ],
      },
    ],
  },
}));

export default tseslint.config(
  {
    ignores: ['**/dist/**', '**/node_modules/**', '**/.angular/**', 'apps/web/.vscode/**'],
  },

  // API (Node, TypeScript)
  {
    files: ['apps/api/**/*.ts'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { globals: globals.node },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  ...contextBoundaries,
  {
    files: ['apps/api/src/shared/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '(^|/)contexts(/|$)',
              message: 'shared/ must not depend on any context.',
            },
          ],
        },
      ],
    },
  },

  // Web (Angular)
  {
    files: ['apps/web/**/*.ts'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      ...angular.configs.tsRecommended,
    ],
    languageOptions: { globals: globals.browser },
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { regex: '(^|/)api/src(/|$)', message: 'The web app must not import API code.' },
          ],
        },
      ],
    },
  },
  {
    files: ['apps/web/**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
  },

  // Tooling files at the root
  {
    files: ['*.js'],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },
);
