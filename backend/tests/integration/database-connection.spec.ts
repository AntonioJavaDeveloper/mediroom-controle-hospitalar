import { afterAll, describe, expect, it } from 'vitest';

import { AppDataSource } from '../../src/database/data-source.js';

describe('Database connection', () => {
    afterAll(async () => {
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
        }
    });

    it('should connect successfully to PostgreSQL', async () => {
        await AppDataSource.initialize();

        expect(AppDataSource.isInitialized).toBe(true);

        await AppDataSource.query('SELECT 1');
    });
});
