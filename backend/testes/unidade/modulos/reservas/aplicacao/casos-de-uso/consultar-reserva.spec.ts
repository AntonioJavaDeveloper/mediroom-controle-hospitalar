import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { ConsultarReserva } from '@/modulos/reservas/aplicacao/casos-de-uso/consultar-reserva';
import type { ConsultasReservas } from '@/modulos/reservas/aplicacao/contratos/consultas-reservas';
import type { ReservaConsulta } from '@/modulos/reservas/aplicacao/dtos/reserva-consulta';
import { ReservaNaoEncontrada } from '@/modulos/reservas/dominio/erros/reserva-nao-encontrada';

describe('ConsultarReserva', () => {
    let consultas: ConsultasReservas;
    let casoDeUso: ConsultarReserva;
    let buscarPorUuid: Mock<ConsultasReservas['buscarPorUuid']>;

    const uuid = '550e8400-e29b-41d4-a716-446655440000';

    let reservaConsultada: ReservaConsulta;

    beforeEach(() => {
        reservaConsultada = {
            uuid,
            recursoUuid: '550e8400-e29b-41d4-a716-446655440010',
            responsavelUuid: '550e8400-e29b-41d4-a716-446655440020',
            procedimento: 'Cirurgia cardíaca',
            dataRetirada: new Date('2026-12-07T10:00:00.000Z'),
            dataDevolucao: null,
            ativa: true,
        };

        buscarPorUuid = vi.fn(() => Promise.resolve(reservaConsultada));

        consultas = {
            buscarPorUuid,
            listar: vi.fn(),
        };

        casoDeUso = new ConsultarReserva(consultas);
    });

    it('deve consultar uma reserva pelo UUID', async () => {
        const resultado = await casoDeUso.executar(uuid);

        expect(buscarPorUuid).toHaveBeenCalledOnce();
        expect(buscarPorUuid).toHaveBeenCalledWith(uuid);

        expect(resultado).toEqual(reservaConsultada);
        expect(resultado.uuid).toBe(uuid);
        expect(resultado.recursoUuid).toBe(reservaConsultada.recursoUuid);
        expect(resultado.responsavelUuid).toBe(reservaConsultada.responsavelUuid);
        expect(resultado.procedimento).toBe('Cirurgia cardíaca');
        expect(resultado.ativa).toBe(true);
        expect(resultado.dataDevolucao).toBeNull();
    });

    it('deve retornar a mesma projeção fornecida pela consulta', async () => {
        const resultado = await casoDeUso.executar(uuid);

        expect(resultado).toBe(reservaConsultada);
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
