
import { defineConfig } from 'eslint/config';
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier/flat';

export default defineConfig([
    {
        ignores: [
            'node_modules/**',
            'backend/dist/**',
            'dist/**',
            'build/**',
            'coverage/**',
        ],
    },

    // JavaScript
    {
        files: ['backend/**/*.{js,mjs,cjs}', '*.config.js'],

        extends: [js.configs.recommended],

        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: globals.node,
        },
    },

    // TypeScript
    {
        files: ['backend/**/*.ts', 'vitest.config.ts'],

        extends: [
            js.configs.recommended,
            tseslint.configs.recommendedTypeChecked,
        ],

        languageOptions: {
            globals: globals.node,

            parserOptions: {
                project: ['./tsconfig.test.json'],
                tsconfigRootDir: import.meta.dirname,
            },
        },
    },

    eslintConfigPrettier,
]);
