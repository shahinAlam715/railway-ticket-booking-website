import tseslint from 'typescript-eslint';

/**
 * ESLint flat config for @railway/api (Express + TypeScript).
 * Non-type-aware rules only — `npm run typecheck` is the type gate (see AGENTS.md).
 */
export default tseslint.config(
  { ignores: ['node_modules/**', 'dist/**', 'coverage/**'] },
  ...tseslint.configs.recommended,
  {
    rules: {
      // Server code should use the pino logger, not console.
      'no-console': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
);
