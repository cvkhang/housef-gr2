import js from '@eslint/js'
import globals from 'globals'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['node_modules']),
  {
    files: ['**/*.js'],
    extends: [js.configs.recommended],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'prefer-const': 'error',
      'no-var': 'error',
      eqeqeq: ['error', 'smart'],
      // Chống gán hàng loạt: không đưa nguyên req.body vào model, dùng validatedBody(req).
      'no-restricted-syntax': ['error', {
        selector: "SpreadElement[argument.type='MemberExpression'][argument.object.name='req'][argument.property.name='body']",
        message: 'Không spread req.body. Dùng validatedBody(req) từ middleware/validate.js.',
      }],
    },
  },
  {
    files: ['tests/**/*.js'],
    languageOptions: { globals: { ...globals.node, ...globals.jest } },
  },
])
