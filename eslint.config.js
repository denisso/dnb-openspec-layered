import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    // Functional core: no React, no outer layers, no side effects
    files: ['src/domain/**/*.{ts,tsx}'],
    ignores: ['src/domain/**/*.test.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          regex: '^react(-dom)?($|/)|(^|/)(hooks|components)(/|$)|(^|/)(App|main)(\\.tsx)?$',
          message: 'domain imports only from domain.',
        }],
      }],
      'no-restricted-globals': ['error',
        'window', 'document', 'localStorage', 'speechSynthesis',
        'setTimeout', 'setInterval', 'requestAnimationFrame',
      ],
      'no-restricted-properties': ['error',
        { object: 'Math', property: 'random', message: 'Pass an RNG as a parameter.' },
        { object: 'Date', property: 'now', message: 'Pass time as a parameter.' },
      ],
    },
  },
  {
    files: ['src/components/**/*.{ts,tsx}'],
    ignores: ['src/components/**/*.test.tsx'],
    rules: {
      '@typescript-eslint/no-restricted-imports': ['error', {
        patterns: [
          { regex: '(^|/)hooks(/|$)', message: 'components receive data via props.' },
          { regex: '(^|/)domain(?!/constants$)(/|$)', allowTypeImports: true, message: 'Use import type from domain; values only from domain/constants.' },
        ],
      }],
    },
  },
])
