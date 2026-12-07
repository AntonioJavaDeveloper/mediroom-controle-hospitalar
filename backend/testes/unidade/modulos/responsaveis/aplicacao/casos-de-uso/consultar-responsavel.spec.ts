import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { ConsultarResponsavel } from '@/modulos/responsaveis/aplicacao/casos-de-uso/consultar-responsavel';
import { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';
import { ResponsavelNaoEncontrado } from '@/modulos/responsaveis/dominio/erros/responsavel-nao-encontrado';
import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';

describe('ConsultarResponsavel', () => {
    let repositorio: Responsaveis;
    let casoDeUso: ConsultarResponsavel;

    let buscarPorUuid: Mock<Responsaveis['buscarPorUuid']>;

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

        repositorio = {
            salvar: vi.fn(),
            atualizar: vi.fn(),
            excluir: vi.fn(),
            buscarPorUuid,
            buscarPorUuidParaAtualizacao: vi.fn(),
            buscarPorIdInterno: vi.fn(),
            buscarPorCredenciais: vi.fn(),
            existeComCredenciais: vi.fn(),
            listar: vi.fn(),
        };

        casoDeUso = new ConsultarResponsavel(repositorio);
    });

    it('deve consultar um responsável pelo UUID', async () => {
        const resultado = await casoDeUso.executar(uuid);

        expect(buscarPorUuid).toHaveBeenCalledOnce();
        expect(buscarPorUuid).toHaveBeenCalledWith(uuid);

        expect(resultado).toBeInstanceOf(Responsavel);
        expect(resultado.obterId()).toBe(1);
        expect(resultado.obterUuid()).toBe(uuid);
        expect(resultado.obterNome()).toBe('Maria Silva');
        expect(resultado.obterCredenciais()).toBe('CRM-12345');
        expect(resultado.obterSetor()).toBe('Centro Cirúrgico');
    });

    it('deve retornar o mesmo responsável encontrado pelo repositório', async () => {
        const resultado = await casoDeUso.executar(uuid);

        expect(resultado).toBe(responsavelPersistido);
    });

    it('deve lançar erro quando não encontrar um responsável pelo UUID', async () => {
        buscarPorUuid.mockResolvedValue(null);

        await expect(casoDeUso.executar(uuid)).rejects.toThrow(ResponsavelNaoEncontrado);

        expect(buscarPorUuid).toHaveBeenCalledOnce();
        expect(buscarPorUuid).toHaveBeenCalledWith(uuid);
    });

    it('deve incluir o UUID informado na mensagem de erro', async () => {
        buscarPorUuid.mockResolvedValue(null);

        await expect(casoDeUso.executar(uuid)).rejects.toThrow(
            `Responsável com UUID "${uuid}" não foi encontrado.`,
        );
    });
});
