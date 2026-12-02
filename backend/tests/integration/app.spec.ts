import { describe, expect, it } from 'vitest';
import request from 'supertest';

import { app } from '../../src/app.js';

describe('GET /', () => {
    it('should return API status', async () => {
        const response = await request(app).get('/');

        expect(response.status).toBe(200);
        expect(response.body).toEqual({
            message: 'MediRoom API funcionando!',
            status: 'OK',
        });
    });
});
