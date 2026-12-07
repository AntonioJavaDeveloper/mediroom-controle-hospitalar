import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { AtualizarResponsavel } from '@/modulos/responsaveis/aplicacao/casos-de-uso/atualizar-responsavel';
import type { AtualizarResponsavelDados } from '@/modulos/responsaveis/aplicacao/dtos/atualizar-responsavel-dados';
import type { TransacoesResponsaveis } from '@/modulos/responsaveis/aplicacao/contratos/transacoes-responsaveis';
import type { UnidadeDeTrabalhoResponsaveis } from '@/modulos/responsaveis/aplicacao/contratos/unidade-de-trabalho-responsaveis';
import { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';
import { ResponsavelJaExiste } from '@/modulos/responsaveis/dominio/erros/responsavel-ja-existe';
import { ResponsavelNaoEncontrado } from '@/modulos/responsaveis/dominio/erros/responsavel-nao-encontrado';
import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';

describe('AtualizarResponsavel', () => {
    let transacoes: TransacoesResponsaveis;
    let unidadeDeTrabalho: UnidadeDeTrabalhoResponsaveis;
    let repositorio: Responsaveis;
    let casoDeUso: AtualizarResponsavel;

    let executar: Mock<TransacoesResponsaveis['executar']>;
    let buscarPorUuidParaAtualizacao: Mock<Responsaveis['buscarPorUuidParaAtualizacao']>;
    let existeComCredenciais: Mock<Responsaveis['existeComCredenciais']>;
    let atualizar: Mock<Responsaveis['atualizar']>;

    let responsavelPersistido: Responsavel;

    const dados: AtualizarResponsavelDados = {
        uuid: '550e8400-e29b-41d4-a716-446655440000',
        nome: 'Maria da Silva',
        credenciais: 'CRM-12345',
        setor: 'Centro Cirúrgico',
    };

    beforeEach(() => {
        responsavelPersistido = Responsavel.reconstituir({
            id: 1,
            uuid: dados.uuid,
            nome: 'Maria Silva',
            credenciais: 'CRM-12345',
            setor: 'Clínica Médica',
        });

        buscarPorUuidParaAtualizacao = vi.fn(() => Promise.resolve(responsavelPersistido));
        existeComCredenciais = vi.fn(() => Promise.resolve(false));
        atualizar = vi.fn((responsavel) => Promise.resolve(responsavel));

        repositorio = {
            salvar: vi.fn(),
            atualizar,
            excluir: vi.fn(),
            buscarPorUuid: vi.fn(),
            buscarPorUuidParaAtualizacao,
            buscarPorIdInterno: vi.fn(),
            buscarPorCredenciais: vi.fn(),
            existeComCredenciais,
            listar: vi.fn(),
        };

        unidadeDeTrabalho = {
            responsaveis: repositorio,
        };

        executar = vi.fn(
            async <T>(
                operacao: (unidadeDeTrabalho: UnidadeDeTrabalhoResponsaveis) => Promise<T>,
            ): Promise<T> => operacao(unidadeDeTrabalho),
        );

        transacoes = { executar };

        casoDeUso = new AtualizarResponsavel(transacoes);
    });

    it('deve atualizar um responsável com dados válidos', async () => {
        const resultado = await casoDeUso.executar(dados);

        expect(executar).toHaveBeenCalledOnce();
        expect(buscarPorUuidParaAtualizacao).toHaveBeenCalledWith(dados.uuid);
        expect(existeComCredenciais).toHaveBeenCalledWith('CRM-12345', 1);
        expect(atualizar).toHaveBeenCalledOnce();

        expect(resultado).toBeInstanceOf(Responsavel);
        expect(resultado.obterId()).toBe(1);
        expect(resultado.obterUuid()).toBe(dados.uuid);
        expect(resultado.obterNome()).toBe('Maria da Silva');
        expect(resultado.obterCredenciais()).toBe('CRM-12345');
        expect(resultado.obterSetor()).toBe('Centro Cirúrgico');
    });

    it('deve lançar erro quando o responsável não for encontrado', async () => {
        buscarPorUuidParaAtualizacao.mockResolvedValue(null);

        await expect(casoDeUso.executar(dados)).rejects.toThrow(ResponsavelNaoEncontrado);

        expect(existeComCredenciais).not.toHaveBeenCalled();
        expect(atualizar).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o responsável encontrado não possuir ID interno', async () => {
        buscarPorUuidParaAtualizacao.mockResolvedValue(
            Responsavel.criar({
                nome: 'Maria Silva',
                credenciais: 'CRM-12345',
                setor: 'Clínica Médica',
            }),
        );

        await expect(casoDeUso.executar(dados)).rejects.toThrow(ResponsavelNaoEncontrado);

        expect(existeComCredenciais).not.toHaveBeenCalled();
        expect(atualizar).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando as credenciais já pertencerem a outro responsável', async () => {
        existeComCredenciais.mockResolvedValue(true);

        await expect(casoDeUso.executar(dados)).rejects.toThrow(ResponsavelJaExiste);

        expect(existeComCredenciais).toHaveBeenCalledWith('CRM-12345', 1);
        expect(atualizar).not.toHaveBeenCalled();
    });

    it('deve consultar a existência utilizando as credenciais normalizadas', async () => {
        await casoDeUso.executar({
            ...dados,
            credenciais: ' CRM-12345 ',
        });

        expect(existeComCredenciais).toHaveBeenCalledWith('CRM-12345', 1);
    });

    it('deve atualizar o responsável utilizando as credenciais normalizadas', async () => {
        await casoDeUso.executar({
            ...dados,
            credenciais: ' CRM-12345 ',
        });

        const responsavelAtualizado = atualizar.mock.calls[0]?.[0];

        expect(responsavelAtualizado?.obterCredenciais()).toBe('CRM-12345');
    });

    it('deve lançar erro quando o repositório não conseguir atualizar o responsável', async () => {
        atualizar.mockResolvedValue(null);

        await expect(casoDeUso.executar(dados)).rejects.toThrow(ResponsavelNaoEncontrado);

        expect(atualizar).toHaveBeenCalledOnce();
    });
});
