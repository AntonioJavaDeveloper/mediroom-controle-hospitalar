import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { ListarResponsaveis } from '@/modulos/responsaveis/aplicacao/casos-de-uso/listar-responsaveis';
import { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';
import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';

describe('ListarResponsaveis', () => {
    let repositorio: Responsaveis;
    let casoDeUso: ListarResponsaveis;
    let listar: Mock<Responsaveis['listar']>;
    let responsaveisPersistidos: Responsavel[];

    beforeEach(() => {
        responsaveisPersistidos = [
            Responsavel.reconstituir({
                id: 1,
                uuid: '550e8400-e29b-41d4-a716-446655440000',
                nome: 'Maria Silva',
                credenciais: 'CRM-12345',
                setor: 'Centro Cirúrgico',
            }),
            Responsavel.reconstituir({
                id: 2,
                uuid: '650e8400-e29b-41d4-a716-446655440001',
                nome: 'João Santos',
                credenciais: 'CRM-67890',
                setor: 'UTI',
            }),
        ];

        listar = vi.fn(() => Promise.resolve({ itens: [], totalItens: 0 }));

        repositorio = {
            salvar: vi.fn(),
            atualizar: vi.fn(),
            excluir: vi.fn(),
            buscarPorUuid: vi.fn(),
            buscarPorUuidParaAtualizacao: vi.fn(),
            buscarPorIdInterno: vi.fn(),
            buscarPorCredenciais: vi.fn(),
            existeComCredenciais: vi.fn(),
            listar,
        };

        casoDeUso = new ListarResponsaveis(repositorio);
    });

    it('deve listar os responsáveis cadastrados e retornar os metadados da paginação', async () => {
        listar.mockResolvedValue({
            itens: responsaveisPersistidos,
            totalItens: 20,
        });

        const resultado = await casoDeUso.executar(2, 10);

        expect(resultado.itens).toHaveLength(2);
        expect(resultado.itens[0]?.obterNome()).toBe('Maria Silva');
        expect(resultado.itens[1]?.obterNome()).toBe('João Santos');
        expect(resultado.totalItens).toBe(20);

        expect(listar).toHaveBeenCalledOnce();
        expect(listar).toHaveBeenCalledWith(10, 10);
    });

    it('deve retornar uma página vazia quando não existirem responsáveis', async () => {
        const resultado = await casoDeUso.executar(1, 10);

        expect(resultado).toEqual({
            itens: [],
            totalItens: 0,
        });

        expect(listar).toHaveBeenCalledOnce();
        expect(listar).toHaveBeenCalledWith(0, 10);
    });

    it('deve preservar as mesmas instâncias dos agregados fornecidos pelo repositório', async () => {
        listar.mockResolvedValue({
            itens: responsaveisPersistidos,
            totalItens: 2,
        });

        const resultado = await casoDeUso.executar(1, 10);

        expect(resultado.itens[0]).toBe(responsaveisPersistidos[0]);
        expect(resultado.itens[1]).toBe(responsaveisPersistidos[1]);
    });
});
