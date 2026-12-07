import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { ConsultarReserva } from '@/modulos/reservas/aplicacao/casos-de-uso/consultar-reserva';
import { Reserva } from '@/modulos/reservas/dominio/agregados/reserva';
import { ReservaNaoEncontrada } from '@/modulos/reservas/dominio/erros/reserva-nao-encontrada';
import type { Reservas } from '@/modulos/reservas/dominio/repositorios/reservas';

describe('ConsultarReserva', () => {
    let repositorio: Reservas;
    let casoDeUso: ConsultarReserva;

    let buscarPorUuid: Mock<Reservas['buscarPorUuid']>;

    const uuid = '550e8400-e29b-41d4-a716-446655440000';

    let reservaPersistida: Reserva;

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

        buscarPorUuid = vi.fn(() => Promise.resolve(reservaPersistida));

        repositorio = {
            salvar: vi.fn(),
            atualizar: vi.fn(),
            buscarPorUuid,
            buscarPorUuidParaAtualizacao: vi.fn(),
            buscarPorIdInterno: vi.fn(),
            existeReservaAtivaParaRecurso: vi.fn(),
            listar: vi.fn(),
        };

        casoDeUso = new ConsultarReserva(repositorio);
    });

    it('deve consultar uma reserva pelo UUID', async () => {
        const resultado = await casoDeUso.executar(uuid);

        expect(buscarPorUuid).toHaveBeenCalledOnce();
        expect(buscarPorUuid).toHaveBeenCalledWith(uuid);

        expect(resultado).toBeInstanceOf(Reserva);
        expect(resultado.obterId()).toBe(1);
        expect(resultado.obterUuid()).toBe(uuid);
        expect(resultado.obterRecursoId()).toBe(10);
        expect(resultado.obterResponsavelId()).toBe(20);
        expect(resultado.obterProcedimento()).toBe('Cirurgia cardíaca');
        expect(resultado.estaAtiva()).toBe(true);
        expect(resultado.obterDataDevolucao()).toBeNull();
    });

    it('deve retornar a mesma reserva encontrada pelo repositório', async () => {
        const resultado = await casoDeUso.executar(uuid);

        expect(resultado).toBe(reservaPersistida);
    });

    it('deve lançar erro quando não encontrar uma reserva pelo UUID', async () => {
        buscarPorUuid.mockResolvedValue(null);

        await expect(casoDeUso.executar(uuid)).rejects.toThrow(ReservaNaoEncontrada);

        expect(buscarPorUuid).toHaveBeenCalledOnce();
        expect(buscarPorUuid).toHaveBeenCalledWith(uuid);
    });

    it('deve incluir o UUID informado na mensagem de erro', async () => {
        buscarPorUuid.mockResolvedValue(null);

        await expect(casoDeUso.executar(uuid)).rejects.toThrow(
            `Reserva com UUID "${uuid}" não foi encontrada.`,
        );
    });
});
