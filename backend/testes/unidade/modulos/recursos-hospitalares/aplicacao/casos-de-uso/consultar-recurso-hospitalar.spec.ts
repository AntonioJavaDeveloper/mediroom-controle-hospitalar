import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { ConsultarRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/consultar-recurso-hospitalar';
import { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';
import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

describe('ConsultarRecursoHospitalar', () => {
    let repositorio: RecursosHospitalares;
    let casoDeUso: ConsultarRecursoHospitalar;

    let buscarPorUuid: Mock<RecursosHospitalares['buscarPorUuid']>;

    const uuid = '550e8400-e29b-41d4-a716-446655440000';

    let recurso: RecursoHospitalar;

    beforeEach(() => {
        recurso = RecursoHospitalar.reconstituir({
            id: 1,
            uuid,
            nome: 'Monitor Multiparamétrico',
            patrimonio: 'PAT-001',
            disponivel: true,
        });

        buscarPorUuid = vi.fn(() => Promise.resolve(recurso));

        repositorio = {
            salvar: vi.fn(),
            atualizar: vi.fn(),
            excluir: vi.fn(),
            buscarPorIdInterno: vi.fn(),
            buscarPorIdInternoParaAtualizacao: vi.fn(),
            buscarPorUuid,
            buscarPorUuidParaAtualizacao: vi.fn(),
            buscarPorPatrimonio: vi.fn(),
            existeComPatrimonio: vi.fn(),
            listar: vi.fn(),
        };

        casoDeUso = new ConsultarRecursoHospitalar(repositorio);
    });

    it('deve retornar o recurso hospitalar encontrado pelo UUID', async () => {
        const resultado = await casoDeUso.executar(uuid);

        expect(resultado).toBe(recurso);
        expect(buscarPorUuid).toHaveBeenCalledOnce();
        expect(buscarPorUuid).toHaveBeenCalledWith(uuid);
    });

    it('deve lançar erro quando o recurso não for encontrado', async () => {
        buscarPorUuid.mockResolvedValue(null);

        await expect(casoDeUso.executar(uuid)).rejects.toThrow(RecursoHospitalarNaoEncontrado);

        expect(buscarPorUuid).toHaveBeenCalledOnce();
        expect(buscarPorUuid).toHaveBeenCalledWith(uuid);
    });
});
