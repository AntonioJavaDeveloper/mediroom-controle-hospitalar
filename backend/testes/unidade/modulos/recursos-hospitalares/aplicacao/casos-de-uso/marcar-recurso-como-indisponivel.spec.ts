import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { MarcarRecursoComoIndisponivel } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/marcar-recurso-como-indisponivel';
import type { TransacoesRecursosHospitalares } from '@/modulos/recursos-hospitalares/aplicacao/contratos/transacoes-recursos-hospitalares';
import type { UnidadeDeTrabalhoRecursosHospitalares } from '@/modulos/recursos-hospitalares/aplicacao/contratos/unidade-de-trabalho-recursos-hospitalares';
import { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';
import { RecursoHospitalarInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-invalido';
import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

describe('MarcarRecursoComoIndisponivel', () => {
    let repositorio: RecursosHospitalares;
    let buscarPorUuidParaAtualizacao: Mock<RecursosHospitalares['buscarPorUuidParaAtualizacao']>;
    let atualizar: Mock<RecursosHospitalares['atualizar']>;
    let executar: Mock<TransacoesRecursosHospitalares['executar']>;
    let transacoes: TransacoesRecursosHospitalares;
    let casoDeUso: MarcarRecursoComoIndisponivel;

    const uuid = '550e8400-e29b-41d4-a716-446655440000';

    beforeEach(() => {
        const recurso = RecursoHospitalar.reconstituir({
            id: 1,
            uuid,
            nome: 'Monitor Multiparamétrico',
            patrimonio: 'PAT-001',
            disponivel: true,
        });

        buscarPorUuidParaAtualizacao = vi.fn(() => Promise.resolve(recurso));
        atualizar = vi.fn(() => Promise.resolve(recurso));

        repositorio = {
            salvar: vi.fn(),
            atualizar,
            excluir: vi.fn(),
            buscarPorIdInterno: vi.fn(),
            buscarPorIdInternoParaAtualizacao: vi.fn(),
            buscarPorUuid: vi.fn(),
            buscarPorUuidParaAtualizacao,
            buscarPorPatrimonio: vi.fn(),
            existeComPatrimonio: vi.fn(),
            listar: vi.fn(),
        };

        const unidadeDeTrabalho: UnidadeDeTrabalhoRecursosHospitalares = {
            recursosHospitalares: repositorio,
        };

        executar = vi.fn(async (operacao) => operacao(unidadeDeTrabalho));

        transacoes = { executar };

        casoDeUso = new MarcarRecursoComoIndisponivel(transacoes);
    });

    it('deve marcar o recurso como indisponível e retornar o recurso atualizado', async () => {
        const resultado = await casoDeUso.executar(uuid);

        expect(resultado).toBeInstanceOf(RecursoHospitalar);
        expect(resultado.estaDisponivel()).toBe(false);
        expect(buscarPorUuidParaAtualizacao).toHaveBeenCalledOnce();
        expect(buscarPorUuidParaAtualizacao).toHaveBeenCalledWith(uuid);
        expect(atualizar).toHaveBeenCalledOnce();
        expect(atualizar).toHaveBeenCalledWith(resultado);
        expect(executar).toHaveBeenCalledOnce();
    });

    it('deve lançar erro quando o recurso não for encontrado', async () => {
        buscarPorUuidParaAtualizacao.mockResolvedValue(null);

        await expect(casoDeUso.executar(uuid)).rejects.toThrow(RecursoHospitalarNaoEncontrado);

        expect(atualizar).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando a atualização retornar null', async () => {
        atualizar.mockResolvedValue(null);

        await expect(casoDeUso.executar(uuid)).rejects.toThrow(RecursoHospitalarNaoEncontrado);

        expect(atualizar).toHaveBeenCalledOnce();
    });

    it('deve lançar erro quando o recurso já estiver indisponível', async () => {
        const recursoIndisponivel = RecursoHospitalar.reconstituir({
            id: 1,
            uuid,
            nome: 'Monitor Multiparamétrico',
            patrimonio: 'PAT-001',
            disponivel: false,
        });

        buscarPorUuidParaAtualizacao.mockResolvedValue(recursoIndisponivel);

        await expect(casoDeUso.executar(uuid)).rejects.toThrow(RecursoHospitalarInvalido);

        expect(atualizar).not.toHaveBeenCalled();
    });

    it('deve executar a operação dentro da transação', async () => {
        await casoDeUso.executar(uuid);

        expect(executar).toHaveBeenCalledOnce();
        expect(buscarPorUuidParaAtualizacao).toHaveBeenCalledOnce();
    });
});
