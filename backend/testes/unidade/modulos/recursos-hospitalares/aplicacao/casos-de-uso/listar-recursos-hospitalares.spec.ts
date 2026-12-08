import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { ListarRecursosHospitalares } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/listar-recursos-hospitalares';
import { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

describe('ListarRecursosHospitalares', () => {
    let repositorio: RecursosHospitalares;
    let listar: Mock<RecursosHospitalares['listar']>;
    let casoDeUso: ListarRecursosHospitalares;

    beforeEach(() => {
        listar = vi.fn(() => Promise.resolve({ itens: [], totalItens: 0 }));

        repositorio = {
            salvar: vi.fn(),
            atualizar: vi.fn(),
            excluir: vi.fn(),
            buscarPorIdInterno: vi.fn(),
            buscarPorIdInternoParaAtualizacao: vi.fn(),
            buscarPorUuid: vi.fn(),
            buscarPorUuidParaAtualizacao: vi.fn(),
            buscarPorPatrimonio: vi.fn(),
            existeComPatrimonio: vi.fn(),
            listar,
        };

        casoDeUso = new ListarRecursosHospitalares(repositorio);
    });

    it('deve retornar os recursos hospitalares e os metadados da consulta paginada', async () => {
        const recursos = [
            RecursoHospitalar.reconstituir({
                id: 1,
                uuid: '550e8400-e29b-41d4-a716-446655440000',
                nome: 'Monitor Multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: true,
            }),
            RecursoHospitalar.reconstituir({
                id: 2,
                uuid: '550e8400-e29b-41d4-a716-446655440001',
                nome: 'Bomba de Infusão',
                patrimonio: 'PAT-002',
                disponivel: false,
            }),
        ];

        listar.mockResolvedValue({
            itens: recursos,
            totalItens: 20,
        });

        const resultado = await casoDeUso.executar(2, 10);

        expect(resultado.itens).toEqual(recursos);
        expect(resultado.itens).toHaveLength(2);
        expect(resultado.totalItens).toBe(20);
        expect(resultado.itens[0]).toBe(recursos[0]);
        expect(resultado.itens[1]).toBe(recursos[1]);

        expect(listar).toHaveBeenCalledOnce();
        expect(listar).toHaveBeenCalledWith(10, 10);
    });

    it('deve retornar uma página vazia quando não houver recursos cadastrados', async () => {
        const resultado = await casoDeUso.executar(1, 10);

        expect(resultado).toEqual({
            itens: [],
            totalItens: 0,
        });

        expect(listar).toHaveBeenCalledOnce();
        expect(listar).toHaveBeenCalledWith(0, 10);
    });
});
