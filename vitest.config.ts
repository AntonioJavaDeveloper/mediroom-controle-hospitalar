
import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

const srcPath = fileURLToPath(
    new URL('./backend/src', import.meta.url),
);

export default defineConfig({
    resolve: {
        alias: {
            '@': srcPath,
        },
    },

    test: {
        include: ['backend/tests/**/*.spec.ts'],
        environment: 'node',

        // Evita que arquivos de teste disputem o mesmo banco.
        fileParallelism: false,

        testTimeout: 30_000,
        hookTimeout: 30_000,

        clearMocks: true,
        restoreMocks: true,
    },
});
