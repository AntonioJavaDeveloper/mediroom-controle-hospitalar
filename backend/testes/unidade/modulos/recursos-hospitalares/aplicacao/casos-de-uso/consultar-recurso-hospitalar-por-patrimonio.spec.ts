import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { ConsultarRecursoHospitalarPorPatrimonio } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/consultar-recurso-hospitalar-por-patrimonio';
import { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';
import { RecursoHospitalarInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-invalido';
import { RecursoHospitalarNaoEncontradoPorPatrimonio } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado-por-patrimonio';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

describe('ConsultarRecursoHospitalarPorPatrimonio', () => {
    let repositorio: RecursosHospitalares;
    let casoDeUso: ConsultarRecursoHospitalarPorPatrimonio;

    let buscarPorPatrimonio: Mock<RecursosHospitalares['buscarPorPatrimonio']>;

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

        buscarPorPatrimonio = vi.fn(() => Promise.resolve(recurso));

        repositorio = {
            salvar: vi.fn(),
            atualizar: vi.fn(),
            excluir: vi.fn(),
            buscarPorIdInterno: vi.fn(),
            buscarPorIdInternoParaAtualizacao: vi.fn(),
            buscarPorUuid: vi.fn(),
            buscarPorUuidParaAtualizacao: vi.fn(),
            buscarPorPatrimonio,
            existeComPatrimonio: vi.fn(),
            listar: vi.fn(),
        };

        casoDeUso = new ConsultarRecursoHospitalarPorPatrimonio(repositorio);
    });

    it('deve retornar o recurso hospitalar encontrado pelo patrimônio', async () => {
        const resultado = await casoDeUso.executar('PAT-001');

        expect(resultado).toBe(recurso);
        expect(buscarPorPatrimonio).toHaveBeenCalledOnce();

        const patrimonioConsultado = buscarPorPatrimonio.mock.calls[0]?.[0];

        expect(patrimonioConsultado?.obterValor()).toBe('PAT-001');
    });

    it('deve consultar o repositório utilizando o patrimônio normalizado', async () => {
        await casoDeUso.executar(' PAT-001 ');

        const patrimonioConsultado = buscarPorPatrimonio.mock.calls[0]?.[0];

        expect(patrimonioConsultado?.obterValor()).toBe('PAT-001');
    });

    it('deve lançar erro quando o recurso não for encontrado pelo patrimônio', async () => {
        buscarPorPatrimonio.mockResolvedValue(null);

        await expect(casoDeUso.executar('PAT-001')).rejects.toThrow(
            RecursoHospitalarNaoEncontradoPorPatrimonio,
        );

        expect(buscarPorPatrimonio).toHaveBeenCalledOnce();
    });

    it('deve lançar erro quando o patrimônio for inválido', async () => {
        await expect(casoDeUso.executar('')).rejects.toThrow(RecursoHospitalarInvalido);

        expect(buscarPorPatrimonio).not.toHaveBeenCalled();
    });
});
