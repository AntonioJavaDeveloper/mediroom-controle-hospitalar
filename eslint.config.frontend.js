
import { defineConfig } from 'eslint/config';
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier/flat';

export default defineConfig([
    {
        ignores: [
            'node_modules/**',
            'frontend/dist/**',
            'dist/**',
            'build/**',
            'coverage/**',
        ],
    },

    // JavaScript
    {
        files: ['frontend/**/*.{js,mjs,cjs}'],

        extends: [js.configs.recommended],

        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: globals.browser,
        },
    },

    // TypeScript
    {
        files: ['frontend/**/*.ts'],

        extends: [
            js.configs.recommended,
            tseslint.configs.recommendedTypeChecked,
        ],

        languageOptions: {
            globals: globals.browser,

            parserOptions: {
                project: ['./tsconfig.frontend.json'],
                tsconfigRootDir: import.meta.dirname,
            },
        },
    },

    eslintConfigPrettier,
]);
