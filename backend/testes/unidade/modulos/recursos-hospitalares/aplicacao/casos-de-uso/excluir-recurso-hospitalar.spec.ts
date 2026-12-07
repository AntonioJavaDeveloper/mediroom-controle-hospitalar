import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { ExcluirRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/excluir-recurso-hospitalar';
import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

describe('ExcluirRecursoHospitalar', () => {
    let repositorio: RecursosHospitalares;
    let excluir: Mock<RecursosHospitalares['excluir']>;
    let casoDeUso: ExcluirRecursoHospitalar;

    beforeEach(() => {
        excluir = vi.fn(() => Promise.resolve(true));

        repositorio = {
            salvar: vi.fn(),
            atualizar: vi.fn(),
            excluir,
            buscarPorIdInterno: vi.fn(),
            buscarPorIdInternoParaAtualizacao: vi.fn(),
            buscarPorUuid: vi.fn(),
            buscarPorUuidParaAtualizacao: vi.fn(),
            buscarPorPatrimonio: vi.fn(),
            existeComPatrimonio: vi.fn(),
            listar: vi.fn(),
        };

        casoDeUso = new ExcluirRecursoHospitalar(repositorio);
    });

    it('deve excluir o recurso hospitalar pelo UUID', async () => {
        const dados = {
            uuid: '550e8400-e29b-41d4-a716-446655440000',
        };

        await expect(casoDeUso.executar(dados)).resolves.toBeUndefined();

        expect(excluir).toHaveBeenCalledOnce();
        expect(excluir).toHaveBeenCalledWith(dados.uuid);
    });

    it('deve lançar erro quando o recurso hospitalar não for encontrado', async () => {
        const dados = {
            uuid: '550e8400-e29b-41d4-a716-446655440000',
        };

        excluir.mockResolvedValue(false);

        await expect(casoDeUso.executar(dados)).rejects.toThrow(RecursoHospitalarNaoEncontrado);

        expect(excluir).toHaveBeenCalledOnce();
        expect(excluir).toHaveBeenCalledWith(dados.uuid);
    });
});
