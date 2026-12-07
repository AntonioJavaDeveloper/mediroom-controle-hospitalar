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
        listar = vi.fn(() => Promise.resolve([]));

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

    it('deve retornar os recursos hospitalares cadastrados', async () => {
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

        listar.mockResolvedValue(recursos);

        const resultado = await casoDeUso.executar();

        expect(resultado).toEqual(recursos);
        expect(resultado).toHaveLength(2);
        expect(listar).toHaveBeenCalledOnce();
    });

    it('deve retornar uma lista vazia quando não houver recursos cadastrados', async () => {
        listar.mockResolvedValue([]);

        const resultado = await casoDeUso.executar();

        expect(resultado).toEqual([]);
        expect(listar).toHaveBeenCalledOnce();
    });
});
