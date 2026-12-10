import tseslint from 'typescript-eslint';

export default [
  { ignores: ['**/dist/**', '**/node_modules/**', 'backend/drizzle/**'] },
  tseslint.configs.base,
  {
    files: ['frontend/src/**/*.{ts,tsx}', 'backend/src/**/*.ts'],
    rules: {
      'no-debugger': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-constant-condition': 'error',
      'no-unreachable': 'error',
      'no-duplicate-imports': 'error',
      eqeqeq: ['error', 'always'],
    },
  },
];
