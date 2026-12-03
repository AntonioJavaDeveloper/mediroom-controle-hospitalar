import { afterAll, describe, expect, it } from 'vitest';

import { poolPg } from '@/banco-de-dados/fonte-de-dados-pg';

interface DatabaseInfo {
    database: string;
    username: string;
}

describe('Pool PostgreSQL', () => {
    afterAll(async () => {
        await poolPg.end();
    });

    it('should connect exclusively to the development database', async () => {
        const result = await poolPg.query<DatabaseInfo>(`
            SELECT
                current_database() AS database,
                current_user AS username
        `);

        expect(result.rows[0]).toEqual(
            expect.objectContaining({
                database: 'mediroom_dev',
            }),
        );

        expect(result.rows[0]?.database).not.toBe('mediroom_dev_test');
    });

    it('should execute native SQL queries', async () => {
        const result = await poolPg.query<{ value: number }>('SELECT 1 AS value');

        expect(result.rows[0]?.value).toBe(1);
    });
});
