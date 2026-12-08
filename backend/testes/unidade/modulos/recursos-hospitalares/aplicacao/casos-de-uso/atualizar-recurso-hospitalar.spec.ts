import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { AtualizarRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/atualizar-recurso-hospitalar';
import type { AtualizarRecursoHospitalarDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/atualizar-recurso-hospitalar-dados';
import type { UnidadeDeTrabalhoRecursosHospitalares } from '@/modulos/recursos-hospitalares/aplicacao/contratos/unidade-de-trabalho-recursos-hospitalares';
import type { TransacoesRecursosHospitalares } from '@/modulos/recursos-hospitalares/aplicacao/contratos/transacoes-recursos-hospitalares';
import { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';
import { RecursoHospitalarJaExiste } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-ja-existe';
import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

describe('AtualizarRecursoHospitalar', () => {
    let repositorio: RecursosHospitalares;
    let transacoes: TransacoesRecursosHospitalares;
    let casoDeUso: AtualizarRecursoHospitalar;

    let atualizar: Mock<RecursosHospitalares['atualizar']>;
    let buscarPorUuidParaAtualizacao: Mock<RecursosHospitalares['buscarPorUuidParaAtualizacao']>;
    let existeComPatrimonio: Mock<RecursosHospitalares['existeComPatrimonio']>;
    let executar: Mock<TransacoesRecursosHospitalares['executar']>;

    const uuid = '550e8400-e29b-41d4-a716-446655440000';

    const dados: AtualizarRecursoHospitalarDados = {
        uuid,
        nome: 'Bomba de Infusão',
        patrimonio: 'PAT-002',
    };

    let recurso: RecursoHospitalar;

    beforeEach(() => {
        recurso = RecursoHospitalar.reconstituir({
            id: 1,
            uuid,
            nome: 'Monitor Multiparamétrico',
            patrimonio: 'PAT-001',
            disponivel: true,
        });

        atualizar = vi.fn((valor) => Promise.resolve(valor));
        buscarPorUuidParaAtualizacao = vi.fn(() => Promise.resolve(recurso));
        existeComPatrimonio = vi.fn(() => Promise.resolve(false));

        repositorio = {
            salvar: vi.fn(),
            atualizar,
            excluir: vi.fn(),
            buscarPorIdInterno: vi.fn(),
            buscarPorIdInternoParaAtualizacao: vi.fn(),
            buscarPorUuid: vi.fn(),
            buscarPorUuidParaAtualizacao,
            buscarPorPatrimonio: vi.fn(),
            existeComPatrimonio,
            listar: vi.fn(),
        };

        const unidadeDeTrabalho: UnidadeDeTrabalhoRecursosHospitalares = {
            recursosHospitalares: repositorio,
        };

        const executarTransacao: TransacoesRecursosHospitalares['executar'] = <T>(
            operacao: (unidadeDeTrabalho: UnidadeDeTrabalhoRecursosHospitalares) => Promise<T>,
        ): Promise<T> => operacao(unidadeDeTrabalho);

        executar = vi.fn(executarTransacao);

        transacoes = { executar };

        casoDeUso = new AtualizarRecursoHospitalar(transacoes);
    });

    it('deve atualizar um recurso hospitalar com dados válidos', async () => {
        const resultado = await casoDeUso.executar(dados);

        expect(resultado).toBe(recurso);
        expect(resultado.obterNome()).toBe('Bomba de Infusão');
        expect(resultado.obterPatrimonio().obterValor()).toBe('PAT-002');

        expect(executar).toHaveBeenCalledOnce();
        expect(buscarPorUuidParaAtualizacao).toHaveBeenCalledWith(uuid);
        expect(existeComPatrimonio).toHaveBeenCalledOnce();
        expect(atualizar).toHaveBeenCalledWith(recurso);
    });

    it('deve lançar erro quando o recurso não for encontrado', async () => {
        buscarPorUuidParaAtualizacao.mockResolvedValue(null);

        await expect(casoDeUso.executar(dados)).rejects.toThrow(RecursoHospitalarNaoEncontrado);

        expect(atualizar).not.toHaveBeenCalled();
        expect(existeComPatrimonio).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o recurso não possuir ID interno', async () => {
        const recursoSemId = RecursoHospitalar.criar({
            nome: 'Monitor Multiparamétrico',
            patrimonio: 'PAT-001',
            disponivel: true,
        });

        buscarPorUuidParaAtualizacao.mockResolvedValue(recursoSemId);

        await expect(casoDeUso.executar(dados)).rejects.toThrow(RecursoHospitalarNaoEncontrado);

        expect(existeComPatrimonio).not.toHaveBeenCalled();
        expect(atualizar).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o patrimônio já pertencer a outro recurso', async () => {
        existeComPatrimonio.mockResolvedValue(true);

        await expect(casoDeUso.executar(dados)).rejects.toThrow(RecursoHospitalarJaExiste);

        const patrimonioConsultado = existeComPatrimonio.mock.calls[0]?.[0];

        expect(patrimonioConsultado?.obterValor()).toBe('PAT-002');
        expect(existeComPatrimonio).toHaveBeenCalledWith(patrimonioConsultado, 1);
        expect(atualizar).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando a atualização não encontrar o recurso', async () => {
        atualizar.mockResolvedValue(null);

        await expect(casoDeUso.executar(dados)).rejects.toThrow(RecursoHospitalarNaoEncontrado);
    });

    it('deve preservar a disponibilidade atual do recurso', async () => {
        recurso.marcarComoIndisponivel();

        await casoDeUso.executar(dados);

        expect(recurso.estaDisponivel()).toBe(false);
    });
});
