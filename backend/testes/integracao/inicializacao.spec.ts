import { afterEach, describe, expect, it, vi } from 'vitest';

import { iniciarAplicacao } from '@/bootstrap';

describe('Inicialização da aplicação', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should initialize the database before starting the server', async () => {
        const ordem: string[] = [];

        const bancoDeDados = {
            initialize: vi.fn(async () => {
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
        expect(bancoDeDados.initialize).toHaveBeenCalledOnce();
        expect(aplicacao.listen).toHaveBeenCalledOnce();
        expect(aplicacao.listen).toHaveBeenCalledWith(3000, expect.any(Function));
    });

    it('should not start the server if database initialization fails', async () => {
        const erro = new Error('Falha na conexão com o banco de dados');

        const bancoDeDados = {
            initialize: vi.fn().mockRejectedValue(erro),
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

        expect(bancoDeDados.initialize).toHaveBeenCalledOnce();
        expect(aplicacao.listen).not.toHaveBeenCalled();
    });
});
