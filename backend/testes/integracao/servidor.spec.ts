
import { describe, expect, it } from 'vitest';

import { AppDataSource } from '@/banco-de-dados/fonte-de-dados-typeorm';

import { criarApp } from '@/app';

const app = criarApp(AppDataSource);

describe('Servidor HTTP', () => {
    it('should start listening on an available port and close successfully', async () => {
        const servidor = app.listen(0);

        try {
            await new Promise<void>((resolve, reject) => {
                servidor.once('listening', resolve);

                servidor.once('error', (erro: Error) => {
                    reject(erro);
                });
            });

            expect(servidor.listening).toBe(true);

            const endereco = servidor.address();

            expect(endereco).not.toBeNull();

            if (endereco && typeof endereco !== 'string') {
                expect(endereco.port).toBeGreaterThan(0);
            }
        } finally {
            if (servidor.listening) {
                await new Promise<void>((resolve, reject) => {
                    servidor.close((erro) => {
                        if (erro) {
                            reject(erro);
                            return;
                        }

                        resolve();
                    });
                });
            }
        }

        expect(servidor.listening).toBe(false);
    });
});
