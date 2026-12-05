import coreWebVitals from 'eslint-config-next/core-web-vitals';
import tseslint from 'typescript-eslint';

/**
 * ESLint flat config for @railway/web (Next.js App Router).
 * Base: eslint-config-next/core-web-vitals (React, hooks, a11y, Next rules,
 * TypeScript). `npm run typecheck` is the type gate (see AGENTS.md).
 */
export default tseslint.config(
  { ignores: ['node_modules/**', '.next/**', 'out/**', 'next-env.d.ts', 'coverage/**'] },
  ...coreWebVitals,
  {
    // Flat config requires the plugin in the same object as its rules.
    plugins: {
      '@typescript-eslint': tseslint.plugin,
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
);
