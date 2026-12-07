import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { CadastrarRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/cadastrar-recurso-hospitalar';
import type { CadastrarRecursoHospitalarDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/cadastrar-recurso-hospitalar-dados';
import { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';
import { RecursoHospitalarJaExiste } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-ja-existe';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

describe('CadastrarRecursoHospitalar', () => {
    let repositorio: RecursosHospitalares;
    let casoDeUso: CadastrarRecursoHospitalar;

    let salvar: Mock<RecursosHospitalares['salvar']>;
    let existeComPatrimonio: Mock<RecursosHospitalares['existeComPatrimonio']>;

    const dados: CadastrarRecursoHospitalarDados = {
        nome: 'Monitor Multiparamétrico',
        patrimonio: 'PAT-001',
        disponivel: true,
    };

    beforeEach(() => {
        salvar = vi.fn((recurso) => Promise.resolve(recurso));
        existeComPatrimonio = vi.fn(() => Promise.resolve(false));

        repositorio = {
            salvar,
            atualizar: vi.fn(),
            excluir: vi.fn(),
            buscarPorIdInterno: vi.fn(),
            buscarPorIdInternoParaAtualizacao: vi.fn(),
            buscarPorUuid: vi.fn(),
            buscarPorUuidParaAtualizacao: vi.fn(),
            buscarPorPatrimonio: vi.fn(),
            existeComPatrimonio,
            listar: vi.fn(),
        };

        casoDeUso = new CadastrarRecursoHospitalar(repositorio);
    });

    it('deve cadastrar um recurso hospitalar com dados válidos', async () => {
        const resultado = await casoDeUso.executar(dados);

        expect(existeComPatrimonio).toHaveBeenCalledOnce();
        expect(salvar).toHaveBeenCalledOnce();

        expect(resultado).toBeInstanceOf(RecursoHospitalar);
        expect(resultado.obterNome()).toBe('Monitor Multiparamétrico');
        expect(resultado.obterPatrimonio().obterValor()).toBe('PAT-001');
        expect(resultado.estaDisponivel()).toBe(true);
    });

    it('deve permitir cadastrar um recurso indisponível', async () => {
        const resultado = await casoDeUso.executar({
            ...dados,
            disponivel: false,
        });

        expect(resultado.estaDisponivel()).toBe(false);
        expect(salvar).toHaveBeenCalledOnce();
    });

    it('deve lançar erro quando já existe um recurso com o mesmo patrimônio', async () => {
        existeComPatrimonio.mockResolvedValue(true);

        await expect(casoDeUso.executar(dados)).rejects.toThrow(RecursoHospitalarJaExiste);

        expect(existeComPatrimonio).toHaveBeenCalledOnce();
        expect(salvar).not.toHaveBeenCalled();
    });

    it('deve verificar a existência pelo patrimônio normalizado', async () => {
        await casoDeUso.executar({
            ...dados,
            patrimonio: ' PAT-001 ',
        });

        const patrimonioConsultado = existeComPatrimonio.mock.calls[0]?.[0];

        expect(patrimonioConsultado?.obterValor()).toBe('PAT-001');
    });
});
