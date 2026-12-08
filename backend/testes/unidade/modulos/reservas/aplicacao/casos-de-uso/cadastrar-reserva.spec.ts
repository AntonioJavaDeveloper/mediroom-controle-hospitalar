import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { CadastrarReserva } from '@/modulos/reservas/aplicacao/casos-de-uso/cadastrar-reserva';
import type { CadastrarReservaDados } from '@/modulos/reservas/aplicacao/dtos/cadastrar-reserva-dados';
import type { TransacoesReservas } from '@/modulos/reservas/aplicacao/contratos/transacoes-reservas';
import type { UnidadeDeTrabalhoReservas } from '@/modulos/reservas/aplicacao/contratos/unidade-de-trabalho-reservas';
import { Reserva } from '@/modulos/reservas/dominio/agregados/reserva';
import { ReservaInvalida } from '@/modulos/reservas/dominio/erros/reserva-invalida';
import { ReservaJaExiste } from '@/modulos/reservas/dominio/erros/reserva-ja-existe';
import { RecursoHospitalarIndisponivel } from '@/modulos/reservas/dominio/erros/recurso-hospitalar-indisponivel';
import { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';
import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';
import { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';
import { ResponsavelNaoEncontrado } from '@/modulos/responsaveis/dominio/erros/responsavel-nao-encontrado';
import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';
import type { Reservas } from '@/modulos/reservas/dominio/repositorios/reservas';

describe('CadastrarReserva', () => {
    let transacoes: TransacoesReservas;
    let unidadeDeTrabalho: UnidadeDeTrabalhoReservas;
    let recursosHospitalares: RecursosHospitalares;
    let responsaveis: Responsaveis;
    let reservas: Reservas;
    let casoDeUso: CadastrarReserva;

    let executar: Mock<TransacoesReservas['executar']>;
    let buscarRecursoPorUuidParaAtualizacao: Mock<
        RecursosHospitalares['buscarPorUuidParaAtualizacao']
    >;
    let buscarResponsavelPorUuid: Mock<Responsaveis['buscarPorUuid']>;
    let existeReservaAtivaParaRecurso: Mock<Reservas['existeReservaAtivaParaRecurso']>;
    let salvarReserva: Mock<Reservas['salvar']>;
    let atualizarRecurso: Mock<RecursosHospitalares['atualizar']>;

    let recursoPersistido: RecursoHospitalar;
    let responsavelPersistido: Responsavel;

    const dados: CadastrarReservaDados = {
        recursoUuid: '550e8400-e29b-41d4-a716-446655440001',
        responsavelUuid: '550e8400-e29b-41d4-a716-446655440002',
        procedimento: 'Cirurgia cardíaca',
    };

    beforeEach(() => {
        recursoPersistido = RecursoHospitalar.reconstituir({
            id: 1,
            uuid: dados.recursoUuid,
            nome: 'Monitor multiparamétrico',
            patrimonio: 'PAT-001',
            disponivel: true,
        });

        responsavelPersistido = Responsavel.reconstituir({
            id: 2,
            uuid: dados.responsavelUuid,
            nome: 'Maria da Silva',
            credenciais: 'CRM-12345',
            setor: 'Centro Cirúrgico',
        });

        buscarRecursoPorUuidParaAtualizacao = vi.fn(() => Promise.resolve(recursoPersistido));
        buscarResponsavelPorUuid = vi.fn(() => Promise.resolve(responsavelPersistido));
        existeReservaAtivaParaRecurso = vi.fn(() => Promise.resolve(false));
        salvarReserva = vi.fn((reserva) => Promise.resolve(reserva));
        atualizarRecurso = vi.fn((recurso) => Promise.resolve(recurso));

        recursosHospitalares = {
            salvar: vi.fn(),
            atualizar: atualizarRecurso,
            excluir: vi.fn(),
            buscarPorIdInterno: vi.fn(),
            buscarPorIdInternoParaAtualizacao: vi.fn(),
            buscarPorUuid: vi.fn(),
            buscarPorUuidParaAtualizacao: buscarRecursoPorUuidParaAtualizacao,
            buscarPorPatrimonio: vi.fn(),
            existeComPatrimonio: vi.fn(),
            listar: vi.fn(),
        };

        responsaveis = {
            salvar: vi.fn(),
            atualizar: vi.fn(),
            excluir: vi.fn(),
            buscarPorUuid: buscarResponsavelPorUuid,
            buscarPorUuidParaAtualizacao: vi.fn(),
            buscarPorIdInterno: vi.fn(),
            buscarPorCredenciais: vi.fn(),
            existeComCredenciais: vi.fn(),
            listar: vi.fn(),
        };

        reservas = {
            salvar: salvarReserva,
            atualizar: vi.fn(),
            buscarPorUuid: vi.fn(),
            buscarPorUuidParaAtualizacao: vi.fn(),
            buscarPorIdInterno: vi.fn(),
            existeReservaAtivaParaRecurso,
            listar: vi.fn(),
        };

        unidadeDeTrabalho = {
            recursosHospitalares,
            responsaveis,
            reservas,
        };

        executar = vi.fn(
            async <T>(
                operacao: (unidadeDeTrabalho: UnidadeDeTrabalhoReservas) => Promise<T>,
            ): Promise<T> => operacao(unidadeDeTrabalho),
        );

        transacoes = { executar };

        casoDeUso = new CadastrarReserva(transacoes);
    });

    it('deve cadastrar uma reserva e marcar o recurso como indisponível', async () => {
        const inicio = new Date();

        const resultado = await casoDeUso.executar(dados);

        const fim = new Date();
        const reservaSalva = salvarReserva.mock.calls[0]?.[0];

        expect(executar).toHaveBeenCalledOnce();
        expect(buscarRecursoPorUuidParaAtualizacao).toHaveBeenCalledWith(dados.recursoUuid);
        expect(buscarResponsavelPorUuid).toHaveBeenCalledWith(dados.responsavelUuid);
        expect(existeReservaAtivaParaRecurso).toHaveBeenCalledWith(1);
        expect(salvarReserva).toHaveBeenCalledOnce();
        expect(atualizarRecurso).toHaveBeenCalledWith(recursoPersistido);

        expect(resultado).toBeInstanceOf(Reserva);
        expect(resultado.obterId()).toBeNull();
        expect(resultado.obterRecursoId()).toBe(1);
        expect(resultado.obterResponsavelId()).toBe(2);
        expect(resultado.obterProcedimento()).toBe('Cirurgia cardíaca');
        expect(resultado.obterDataRetirada().getTime()).toBeGreaterThanOrEqual(inicio.getTime());
        expect(resultado.obterDataRetirada().getTime()).toBeLessThanOrEqual(fim.getTime());

        expect(reservaSalva).toBe(resultado);
        expect(recursoPersistido.estaDisponivel()).toBe(false);
    });

    it('deve lançar erro quando o recurso não for encontrado', async () => {
        buscarRecursoPorUuidParaAtualizacao.mockResolvedValue(null);

        await expect(casoDeUso.executar(dados)).rejects.toThrow(RecursoHospitalarNaoEncontrado);

        expect(buscarResponsavelPorUuid).not.toHaveBeenCalled();
        expect(salvarReserva).not.toHaveBeenCalled();
        expect(atualizarRecurso).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o recurso estiver indisponível', async () => {
        recursoPersistido.marcarComoIndisponivel();

        await expect(casoDeUso.executar(dados)).rejects.toThrow(RecursoHospitalarIndisponivel);

        expect(buscarResponsavelPorUuid).not.toHaveBeenCalled();
        expect(salvarReserva).not.toHaveBeenCalled();
        expect(atualizarRecurso).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o responsável não for encontrado', async () => {
        buscarResponsavelPorUuid.mockResolvedValue(null);

        await expect(casoDeUso.executar(dados)).rejects.toThrow(ResponsavelNaoEncontrado);

        expect(existeReservaAtivaParaRecurso).not.toHaveBeenCalled();
        expect(salvarReserva).not.toHaveBeenCalled();
        expect(atualizarRecurso).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o recurso encontrado não possuir ID interno', async () => {
        buscarRecursoPorUuidParaAtualizacao.mockResolvedValue(
            RecursoHospitalar.criar({
                nome: 'Monitor multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: true,
            }),
        );

        await expect(casoDeUso.executar(dados)).rejects.toThrow(ReservaInvalida);

        expect(existeReservaAtivaParaRecurso).not.toHaveBeenCalled();
        expect(salvarReserva).not.toHaveBeenCalled();
        expect(atualizarRecurso).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o responsável encontrado não possuir ID interno', async () => {
        buscarResponsavelPorUuid.mockResolvedValue(
            Responsavel.criar({
                nome: 'Maria da Silva',
                credenciais: 'CRM-12345',
                setor: 'Centro Cirúrgico',
            }),
        );

        await expect(casoDeUso.executar(dados)).rejects.toThrow(ReservaInvalida);

        expect(existeReservaAtivaParaRecurso).not.toHaveBeenCalled();
        expect(salvarReserva).not.toHaveBeenCalled();
        expect(atualizarRecurso).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o recurso já possuir uma reserva ativa', async () => {
        existeReservaAtivaParaRecurso.mockResolvedValue(true);

        await expect(casoDeUso.executar(dados)).rejects.toThrow(ReservaJaExiste);

        expect(existeReservaAtivaParaRecurso).toHaveBeenCalledWith(1);
        expect(salvarReserva).not.toHaveBeenCalled();
        expect(atualizarRecurso).not.toHaveBeenCalled();
        expect(recursoPersistido.estaDisponivel()).toBe(true);
    });

    it('deve lançar erro quando o repositório não conseguir atualizar o recurso', async () => {
        atualizarRecurso.mockResolvedValue(null);

        await expect(casoDeUso.executar(dados)).rejects.toThrow(RecursoHospitalarNaoEncontrado);

        expect(salvarReserva).toHaveBeenCalledOnce();
        expect(atualizarRecurso).toHaveBeenCalledOnce();
        expect(recursoPersistido.estaDisponivel()).toBe(false);
    });
});
