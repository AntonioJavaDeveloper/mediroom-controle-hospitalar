import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { AppDataSource } from '@/banco-de-dados/fonte-de-dados-typeorm';

describe('AppDataSource', () => {
    beforeAll(async () => {
        await AppDataSource.initialize();
    });

    afterAll(async () => {
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
        }
    });

    it('should connect exclusively to the development database', async () => {
        const rows: unknown = await AppDataSource.query(`
            SELECT
                current_database() AS database,
                current_user AS username
        `);

        if (!Array.isArray(rows)) {
            throw new Error('A consulta não retornou um array.');
        }

        const result: unknown = rows[0];

        if (
            typeof result !== 'object' ||
            result === null ||
            !('database' in result) ||
            !('username' in result) ||
            typeof result.database !== 'string' ||
            typeof result.username !== 'string'
        ) {
            throw new Error('A consulta retornou um resultado inesperado.');
        }

        expect(result.database).toBe('mediroom_dev');
        expect(result.database).not.toBe('mediroom_dev_test');
    });
});
