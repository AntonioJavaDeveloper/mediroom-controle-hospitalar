import { afterEach, describe, expect, it, vi } from 'vitest';

import { iniciarAplicacao } from '@/bootstrap';

describe('Inicialização da aplicação', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should verify the database connection before starting the server', async () => {
        const ordem: string[] = [];

        const bancoDeDados = {
            query: vi.fn(() => {
                ordem.push('banco');
                return Promise.resolve();
            }),
        };

        const aplicacao = {
            listen: vi.fn((_porta: number, callback?: () => void) => {
                ordem.push('servidor');
                callback?.();
            }),
        };

        vi.spyOn(console, 'log').mockImplementation(() => {});

        await iniciarAplicacao({
            bancoDeDados,
            aplicacao,
            porta: 3000,
        });

        expect(ordem).toEqual(['banco', 'servidor']);
        expect(bancoDeDados.query).toHaveBeenCalledOnce();
        expect(bancoDeDados.query).toHaveBeenCalledWith('SELECT 1');
        expect(aplicacao.listen).toHaveBeenCalledOnce();
        expect(aplicacao.listen).toHaveBeenCalledWith(3000, expect.any(Function));
    });

    it('should not start the server if database connection fails', async () => {
        const erro = new Error('Falha na conexão com o banco de dados');

        const bancoDeDados = {
            query: vi.fn(() => Promise.reject(erro)),
        };

        const aplicacao = {
            listen: vi.fn(),
        };

        await expect(
            iniciarAplicacao({
                bancoDeDados,
                aplicacao,
                porta: 3000,
            }),
        ).rejects.toThrow('Falha na conexão com o banco de dados');

        expect(bancoDeDados.query).toHaveBeenCalledOnce();
        expect(bancoDeDados.query).toHaveBeenCalledWith('SELECT 1');
        expect(aplicacao.listen).not.toHaveBeenCalled();
    });
});
