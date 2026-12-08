import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { CadastrarResponsavel } from '@/modulos/responsaveis/aplicacao/casos-de-uso/cadastrar-responsavel';
import type { CadastrarResponsavelDados } from '@/modulos/responsaveis/aplicacao/dtos/cadastrar-responsavel-dados';
import { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';
import { ResponsavelJaExiste } from '@/modulos/responsaveis/dominio/erros/responsavel-ja-existe';
import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';

describe('CadastrarResponsavel', () => {
    let repositorio: Responsaveis;
    let casoDeUso: CadastrarResponsavel;

    let salvar: Mock<Responsaveis['salvar']>;
    let existeComCredenciais: Mock<Responsaveis['existeComCredenciais']>;

    const dados: CadastrarResponsavelDados = {
        nome: 'João da Silva',
        credenciais: 'CRM-12345',
        setor: 'Centro Cirúrgico',
    };

    beforeEach(() => {
        salvar = vi.fn((responsavel) => Promise.resolve(responsavel));
        existeComCredenciais = vi.fn(() => Promise.resolve(false));

        repositorio = {
            salvar,
            atualizar: vi.fn(),
            excluir: vi.fn(),
            buscarPorUuid: vi.fn(),
            buscarPorUuidParaAtualizacao: vi.fn(),
            buscarPorIdInterno: vi.fn(),
            buscarPorCredenciais: vi.fn(),
            existeComCredenciais,
            listar: vi.fn(),
        };

        casoDeUso = new CadastrarResponsavel(repositorio);
    });

    it('deve cadastrar um responsável com dados válidos', async () => {
        const resultado = await casoDeUso.executar(dados);

        expect(existeComCredenciais).toHaveBeenCalledOnce();
        expect(salvar).toHaveBeenCalledOnce();

        expect(resultado).toBeInstanceOf(Responsavel);
        expect(resultado.obterNome()).toBe('João da Silva');
        expect(resultado.obterCredenciais()).toBe('CRM-12345');
        expect(resultado.obterSetor()).toBe('Centro Cirúrgico');
    });

    it('deve lançar erro quando já existe um responsável com as mesmas credenciais', async () => {
        existeComCredenciais.mockResolvedValue(true);

        await expect(casoDeUso.executar(dados)).rejects.toThrow(ResponsavelJaExiste);

        expect(existeComCredenciais).toHaveBeenCalledOnce();
        expect(salvar).not.toHaveBeenCalled();
    });

    it('deve consultar a existência utilizando as credenciais normalizadas', async () => {
        await casoDeUso.executar({
            ...dados,
            credenciais: ' CRM-12345 ',
        });

        expect(existeComCredenciais).toHaveBeenCalledWith('CRM-12345');
    });

    it('deve persistir o responsável com as credenciais normalizadas', async () => {
        const resultado = await casoDeUso.executar({
            ...dados,
            credenciais: ' CRM-12345 ',
        });

        expect(resultado.obterCredenciais()).toBe('CRM-12345');
        expect(salvar).toHaveBeenCalledWith(resultado);
    });

    it('deve lançar erro com as credenciais normalizadas quando houver duplicidade', async () => {
        existeComCredenciais.mockResolvedValue(true);

        await expect(
            casoDeUso.executar({
                ...dados,
                credenciais: ' CRM-12345 ',
            }),
        ).rejects.toThrow('Já existe um responsável com as credenciais "CRM-12345".');
    });
});
