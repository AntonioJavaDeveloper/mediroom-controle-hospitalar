import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { RegistrarDevolucaoReserva } from '@/modulos/reservas/aplicacao/casos-de-uso/registrar-devolucao-reserva';
import type { TransacoesReservas } from '@/modulos/reservas/aplicacao/contratos/transacoes-reservas';
import type { UnidadeDeTrabalhoReservas } from '@/modulos/reservas/aplicacao/contratos/unidade-de-trabalho-reservas';
import { Reserva } from '@/modulos/reservas/dominio/agregados/reserva';
import { ReservaInvalida } from '@/modulos/reservas/dominio/erros/reserva-invalida';
import { ReservaNaoEncontrada } from '@/modulos/reservas/dominio/erros/reserva-nao-encontrada';
import { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';
import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';
import { RecursoHospitalarNaoEncontradoPorId } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado-por-id';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';
import type { Reservas } from '@/modulos/reservas/dominio/repositorios/reservas';

describe('RegistrarDevolucaoReserva', () => {
    let transacoes: TransacoesReservas;
    let unidadeDeTrabalho: UnidadeDeTrabalhoReservas;
    let reservas: Reservas;
    let recursosHospitalares: RecursosHospitalares;
    let casoDeUso: RegistrarDevolucaoReserva;

    let executar: Mock<TransacoesReservas['executar']>;
    let buscarReservaPorUuidParaAtualizacao: Mock<Reservas['buscarPorUuidParaAtualizacao']>;
    let buscarRecursoPorIdInternoParaAtualizacao: Mock<
        RecursosHospitalares['buscarPorIdInternoParaAtualizacao']
    >;
    let atualizarReserva: Mock<Reservas['atualizar']>;
    let atualizarRecurso: Mock<RecursosHospitalares['atualizar']>;

    let reservaPersistida: Reserva;
    let recursoPersistido: RecursoHospitalar;

    const uuid = '550e8400-e29b-41d4-a716-446655440001';
    const recursoUuid = '550e8400-e29b-41d4-a716-446655440002';

    beforeEach(() => {
        reservaPersistida = Reserva.reconstituir({
            id: 1,
            uuid,
            recursoId: 10,
            responsavelId: 20,
            procedimento: 'Cirurgia cardíaca',
            dataRetirada: new Date('2026-12-07T10:00:00.000Z'),
            dataDevolucao: null,
        });

        recursoPersistido = RecursoHospitalar.reconstituir({
            id: 10,
            uuid: recursoUuid,
            nome: 'Monitor multiparamétrico',
            patrimonio: 'PAT-001',
            disponivel: false,
        });

        buscarReservaPorUuidParaAtualizacao = vi.fn(() => Promise.resolve(reservaPersistida));
        buscarRecursoPorIdInternoParaAtualizacao = vi.fn(() => Promise.resolve(recursoPersistido));
        atualizarReserva = vi.fn((reserva) => Promise.resolve(reserva));
        atualizarRecurso = vi.fn((recurso) => Promise.resolve(recurso));

        reservas = {
            salvar: vi.fn(),
            atualizar: atualizarReserva,
            buscarPorUuid: vi.fn(),
            buscarPorUuidParaAtualizacao: buscarReservaPorUuidParaAtualizacao,
            buscarPorIdInterno: vi.fn(),
            existeReservaAtivaParaRecurso: vi.fn(),
            listar: vi.fn(),
        };

        recursosHospitalares = {
            salvar: vi.fn(),
            atualizar: atualizarRecurso,
            excluir: vi.fn(),
            buscarPorIdInterno: vi.fn(),
            buscarPorIdInternoParaAtualizacao: buscarRecursoPorIdInternoParaAtualizacao,
            buscarPorUuid: vi.fn(),
            buscarPorUuidParaAtualizacao: vi.fn(),
            buscarPorPatrimonio: vi.fn(),
            existeComPatrimonio: vi.fn(),
            listar: vi.fn(),
        };

        unidadeDeTrabalho = {
            reservas,
            recursosHospitalares,
            responsaveis: {
                salvar: vi.fn(),
                atualizar: vi.fn(),
                excluir: vi.fn(),
                buscarPorUuid: vi.fn(),
                buscarPorUuidParaAtualizacao: vi.fn(),
                buscarPorIdInterno: vi.fn(),
                buscarPorCredenciais: vi.fn(),
                existeComCredenciais: vi.fn(),
                listar: vi.fn(),
            },
        };

        executar = vi.fn(
            async <T>(
                operacao: (unidadeDeTrabalho: UnidadeDeTrabalhoReservas) => Promise<T>,
            ): Promise<T> => operacao(unidadeDeTrabalho),
        );

        transacoes = { executar };

        casoDeUso = new RegistrarDevolucaoReserva(transacoes);
    });

    it('deve registrar a devolução e disponibilizar novamente o recurso', async () => {
        const inicio = new Date();

        const resultado = await casoDeUso.executar(uuid);

        const fim = new Date();

        expect(executar).toHaveBeenCalledOnce();
        expect(buscarReservaPorUuidParaAtualizacao).toHaveBeenCalledWith(uuid);
        expect(buscarRecursoPorIdInternoParaAtualizacao).toHaveBeenCalledWith(10);

        expect(atualizarReserva).toHaveBeenCalledOnce();
        expect(atualizarRecurso).toHaveBeenCalledOnce();

        expect(atualizarReserva.mock.invocationCallOrder[0]).toBeLessThan(
            atualizarRecurso.mock.invocationCallOrder[0]!,
        );

        expect(resultado).toBe(reservaPersistida);
        expect(resultado.estaAtiva()).toBe(false);

        const dataDevolucao = resultado.obterDataDevolucao();

        expect(dataDevolucao).not.toBeNull();
        expect(dataDevolucao!.getTime()).toBeGreaterThanOrEqual(inicio.getTime());
        expect(dataDevolucao!.getTime()).toBeLessThanOrEqual(fim.getTime());

        expect(recursoPersistido.estaDisponivel()).toBe(true);
    });

    it('deve lançar erro quando a reserva não for encontrada', async () => {
        buscarReservaPorUuidParaAtualizacao.mockResolvedValue(null);

        await expect(casoDeUso.executar(uuid)).rejects.toThrow(ReservaNaoEncontrada);

        expect(buscarReservaPorUuidParaAtualizacao).toHaveBeenCalledWith(uuid);
        expect(buscarRecursoPorIdInternoParaAtualizacao).not.toHaveBeenCalled();
        expect(atualizarReserva).not.toHaveBeenCalled();
        expect(atualizarRecurso).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando a reserva já tiver sido devolvida', async () => {
        reservaPersistida.registrarDevolucao(new Date('2026-12-07T11:00:00.000Z'));

        await expect(casoDeUso.executar(uuid)).rejects.toThrow(ReservaInvalida);

        expect(buscarRecursoPorIdInternoParaAtualizacao).not.toHaveBeenCalled();
        expect(atualizarReserva).not.toHaveBeenCalled();
        expect(atualizarRecurso).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o recurso associado à reserva não for encontrado', async () => {
        buscarRecursoPorIdInternoParaAtualizacao.mockResolvedValue(null);

        await expect(casoDeUso.executar(uuid)).rejects.toThrow(RecursoHospitalarNaoEncontradoPorId);

        expect(buscarRecursoPorIdInternoParaAtualizacao).toHaveBeenCalledWith(10);
        expect(atualizarReserva).not.toHaveBeenCalled();
        expect(atualizarRecurso).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o recurso associado não possuir UUID', async () => {
        buscarRecursoPorIdInternoParaAtualizacao.mockResolvedValue(
            RecursoHospitalar.criar({
                nome: 'Monitor multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: false,
            }),
        );

        await expect(casoDeUso.executar(uuid)).rejects.toThrow(ReservaInvalida);

        expect(atualizarReserva).not.toHaveBeenCalled();
        expect(atualizarRecurso).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o repositório não conseguir atualizar a reserva', async () => {
        atualizarReserva.mockResolvedValue(null);

        await expect(casoDeUso.executar(uuid)).rejects.toThrow(ReservaNaoEncontrada);

        expect(atualizarReserva).toHaveBeenCalledOnce();
        expect(atualizarRecurso).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o repositório não conseguir atualizar o recurso', async () => {
        atualizarRecurso.mockResolvedValue(null);

        await expect(casoDeUso.executar(uuid)).rejects.toThrow(RecursoHospitalarNaoEncontrado);

        expect(atualizarReserva).toHaveBeenCalledOnce();
        expect(atualizarRecurso).toHaveBeenCalledOnce();
        expect(recursoPersistido.estaDisponivel()).toBe(true);
    });
});
