import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { ConsultarResponsavelPorCredenciais } from '@/modulos/responsaveis/aplicacao/casos-de-uso/consultar-responsavel-por-credenciais';
import { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';
import { ResponsavelNaoEncontrado } from '@/modulos/responsaveis/dominio/erros/responsavel-nao-encontrado';
import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';

describe('ConsultarResponsavelPorCredenciais', () => {
    let repositorio: Responsaveis;
    let casoDeUso: ConsultarResponsavelPorCredenciais;

    let buscarPorCredenciais: Mock<Responsaveis['buscarPorCredenciais']>;

    const credenciais = 'CRM-12345';

    let responsavelPersistido: Responsavel;

    beforeEach(() => {
        responsavelPersistido = Responsavel.reconstituir({
            id: 1,
            uuid: '550e8400-e29b-41d4-a716-446655440000',
            nome: 'Maria Silva',
            credenciais,
            setor: 'Centro Cirúrgico',
        });

        buscarPorCredenciais = vi.fn(() => Promise.resolve(responsavelPersistido));

        repositorio = {
            salvar: vi.fn(),
            atualizar: vi.fn(),
            excluir: vi.fn(),
            buscarPorUuid: vi.fn(),
            buscarPorUuidParaAtualizacao: vi.fn(),
            buscarPorIdInterno: vi.fn(),
            buscarPorCredenciais,
            existeComCredenciais: vi.fn(),
            listar: vi.fn(),
        };

        casoDeUso = new ConsultarResponsavelPorCredenciais(repositorio);
    });

    it('deve consultar um responsável pelas credenciais', async () => {
        const resultado = await casoDeUso.executar(credenciais);

        expect(buscarPorCredenciais).toHaveBeenCalledOnce();
        expect(buscarPorCredenciais).toHaveBeenCalledWith(credenciais);

        expect(resultado).toBeInstanceOf(Responsavel);
        expect(resultado.obterId()).toBe(1);
        expect(resultado.obterNome()).toBe('Maria Silva');
        expect(resultado.obterCredenciais()).toBe(credenciais);
        expect(resultado.obterSetor()).toBe('Centro Cirúrgico');
    });

    it('deve retornar o mesmo responsável encontrado pelo repositório', async () => {
        const resultado = await casoDeUso.executar(credenciais);

        expect(resultado).toBe(responsavelPersistido);
    });

    it('deve lançar erro quando não encontrar um responsável pelas credenciais', async () => {
        buscarPorCredenciais.mockResolvedValue(null);

        await expect(casoDeUso.executar(credenciais)).rejects.toThrow(ResponsavelNaoEncontrado);

        expect(buscarPorCredenciais).toHaveBeenCalledOnce();
        expect(buscarPorCredenciais).toHaveBeenCalledWith(credenciais);
    });

    it('deve incluir as credenciais normalizadas na mensagem de erro', async () => {
        buscarPorCredenciais.mockResolvedValue(null);

        await expect(casoDeUso.executar('  CRM-12345  ')).rejects.toThrow(
            'Responsável com UUID "CRM-12345" não foi encontrado.',
        );
    });
    it('deve normalizar as credenciais antes de consultar o repositório', async () => {
        await casoDeUso.executar('  CRM-12345  ');

        expect(buscarPorCredenciais).toHaveBeenCalledWith(credenciais);
    });
});
