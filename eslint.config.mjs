// One lint config for the repo. Architecture rules (layering, vendors, size budgets) live in tools/src/check-rules.ts
// because they are about where code sits, not how a line is written.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**', '**/dist/**', '**/.next/**', '**/.expo/**', '**/coverage/**',
      'packages/db/drizzle/**', '**/next-env.d.ts', '**/*.config.{js,cjs,mjs}', '**/babel.config.js', '**/metro.config.js',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },
  {
    // The pen (R1-167, review M7) loads Gesture Handler only when its build flag is on: a `require` behind the inlined
    // flag, which the bundler drops with the flag off. Only these two modules may be loaded that way.
    files: ['apps/learner/src/reader/ink/pen/*.native.tsx'],
    rules: { '@typescript-eslint/no-require-imports': ['error', { allow: ['^react-native-gesture-handler$', '^\\./PenSurface\\.native$'] }] },
  },
);
