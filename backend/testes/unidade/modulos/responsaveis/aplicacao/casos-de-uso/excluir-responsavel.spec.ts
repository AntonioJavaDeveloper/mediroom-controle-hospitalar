import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { ExcluirResponsavel } from '@/modulos/responsaveis/aplicacao/casos-de-uso/excluir-responsavel';
import { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';
import { ResponsavelNaoEncontrado } from '@/modulos/responsaveis/dominio/erros/responsavel-nao-encontrado';
import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';

describe('ExcluirResponsavel', () => {
    let repositorio: Responsaveis;
    let casoDeUso: ExcluirResponsavel;

    let buscarPorUuid: Mock<Responsaveis['buscarPorUuid']>;
    let excluir: Mock<Responsaveis['excluir']>;

    const uuid = '550e8400-e29b-41d4-a716-446655440000';

    let responsavelPersistido: Responsavel;

    beforeEach(() => {
        responsavelPersistido = Responsavel.reconstituir({
            id: 1,
            uuid,
            nome: 'Maria Silva',
            credenciais: 'CRM-12345',
            setor: 'Centro Cirúrgico',
        });

        buscarPorUuid = vi.fn(() => Promise.resolve(responsavelPersistido));
        excluir = vi.fn(() => Promise.resolve(true));

        repositorio = {
            salvar: vi.fn(),
            atualizar: vi.fn(),
            excluir,
            buscarPorUuid,
            buscarPorUuidParaAtualizacao: vi.fn(),
            buscarPorIdInterno: vi.fn(),
            buscarPorCredenciais: vi.fn(),
            existeComCredenciais: vi.fn(),
            listar: vi.fn(),
        };

        casoDeUso = new ExcluirResponsavel(repositorio);
    });

    it('deve excluir um responsável existente', async () => {
        await expect(casoDeUso.executar({ uuid })).resolves.toBeUndefined();

        expect(buscarPorUuid).toHaveBeenCalledOnce();
        expect(buscarPorUuid).toHaveBeenCalledWith(uuid);

        expect(excluir).toHaveBeenCalledOnce();
        expect(excluir).toHaveBeenCalledWith(uuid);
    });

    it('deve consultar o responsável antes de solicitar a exclusão', async () => {
        const ordemDasOperacoes: string[] = [];

        buscarPorUuid.mockImplementation(() => {
            ordemDasOperacoes.push('buscar');
            return Promise.resolve(responsavelPersistido);
        });

        excluir.mockImplementation(() => {
            ordemDasOperacoes.push('excluir');
            return Promise.resolve(true);
        });

        await casoDeUso.executar({ uuid });

        expect(ordemDasOperacoes).toEqual(['buscar', 'excluir']);
    });

    it('deve lançar erro quando não encontrar o responsável', async () => {
        buscarPorUuid.mockResolvedValue(null);

        await expect(casoDeUso.executar({ uuid })).rejects.toThrow(ResponsavelNaoEncontrado);

        expect(buscarPorUuid).toHaveBeenCalledWith(uuid);
        expect(excluir).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando a exclusão não for realizada', async () => {
        excluir.mockResolvedValue(false);

        await expect(casoDeUso.executar({ uuid })).rejects.toThrow(ResponsavelNaoEncontrado);

        expect(buscarPorUuid).toHaveBeenCalledWith(uuid);
        expect(excluir).toHaveBeenCalledWith(uuid);
    });

    it('deve incluir o UUID na mensagem de erro quando a exclusão falhar', async () => {
        excluir.mockResolvedValue(false);

        await expect(casoDeUso.executar({ uuid })).rejects.toThrow(
            `Responsável com UUID "${uuid}" não foi encontrado.`,
        );
    });
});
