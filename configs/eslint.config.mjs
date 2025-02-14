import globals from 'globals';
import pluginJs from '@eslint/js';
import pluginHtml from 'eslint-plugin-html';

export default [
  {
    files: ['**/*.js', '**/*.html'],
    plugins: {
      html: pluginHtml
    },
    languageOptions: {
      sourceType: 'module',
      ecmaVersion: 2022,
      globals: {
        ...globals.browser,
        ...globals.node,
        d3: 'readonly'
      }
    }
  },
  pluginJs.configs.recommended,
  {
    rules: {
      'no-template-curly-in-string': 'error',
      camelcase: ['error', { ignoreGlobals: true }],
      'max-depth': ['error'],
      'max-nested-callbacks': ['error', { max: 4 }],
      'prefer-arrow-callback': 'error',
      'prefer-const': 'error',
      'prefer-template': 'error',
      'sort-imports': 'error',
      'no-loop-func': 'warn',
      'semi': ['error', 'always'],
      'no-duplicate-imports': 'error',
      'no-unused-vars': ['error', { 'vars': 'all', 'args': 'after-used' }],
      'no-var': 'error',
      'eqeqeq': ['error', 'always'],
      'no-console': 'warn',
      'no-unreachable': 'error'
    },
  },
];
