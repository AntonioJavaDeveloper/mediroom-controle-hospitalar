
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { AppDataSource } from '@/banco-de-dados/fonte-de-dados-typeorm';

import { criarApp } from '@/app';

const app = criarApp(AppDataSource);

describe('Aplicação HTTP', () => {
    describe('GET /', () => {
        it('should return 200 and a success message', async () => {
            const response = await request(app).get('/');

            expect(response.status).toBe(200);

            expect(response.body).toEqual({
                mensagem: 'API MediRoom funcionando!',
            });
        });

        it('should return a JSON response', async () => {
            const response = await request(app).get('/');

            expect(response.headers['content-type']).toMatch(/application\/json/);
        });
    });
});
