import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { ListarReservas } from '@/modulos/reservas/aplicacao/casos-de-uso/listar-reservas';
import { Reserva } from '@/modulos/reservas/dominio/agregados/reserva';
import type { Reservas } from '@/modulos/reservas/dominio/repositorios/reservas';

describe('ListarReservas', () => {
    let repositorio: Reservas;
    let casoDeUso: ListarReservas;

    let listar: Mock<Reservas['listar']>;

    let reservasPersistidas: Reserva[];

    beforeEach(() => {
        reservasPersistidas = [
            Reserva.reconstituir({
                id: 1,
                uuid: '550e8400-e29b-41d4-a716-446655440001',
                recursoId: 10,
                responsavelId: 20,
                procedimento: 'Cirurgia cardíaca',
                dataRetirada: new Date('2026-12-07T10:00:00.000Z'),
                dataDevolucao: null,
            }),
            Reserva.reconstituir({
                id: 2,
                uuid: '550e8400-e29b-41d4-a716-446655440002',
                recursoId: 11,
                responsavelId: 21,
                procedimento: 'Exame de imagem',
                dataRetirada: new Date('2026-12-07T11:00:00.000Z'),
                dataDevolucao: new Date('2026-12-07T12:00:00.000Z'),
            }),
        ];

        listar = vi.fn(() => Promise.resolve(reservasPersistidas));

        repositorio = {
            salvar: vi.fn(),
            atualizar: vi.fn(),
            buscarPorUuid: vi.fn(),
            buscarPorUuidParaAtualizacao: vi.fn(),
            buscarPorIdInterno: vi.fn(),
            existeReservaAtivaParaRecurso: vi.fn(),
            listar,
        };

        casoDeUso = new ListarReservas(repositorio);
    });

    it('deve consultar e retornar as reservas cadastradas', async () => {
        const resultado = await casoDeUso.executar();

        expect(listar).toHaveBeenCalledOnce();

        expect(resultado).toHaveLength(2);
        expect(resultado[0]?.obterId()).toBe(1);
        expect(resultado[0]?.obterProcedimento()).toBe('Cirurgia cardíaca');
        expect(resultado[0]?.estaAtiva()).toBe(true);

        expect(resultado[1]?.obterId()).toBe(2);
        expect(resultado[1]?.obterProcedimento()).toBe('Exame de imagem');
        expect(resultado[1]?.estaAtiva()).toBe(false);
    });

    it('deve retornar uma lista vazia quando não houver reservas cadastradas', async () => {
        listar.mockResolvedValue([]);

        const resultado = await casoDeUso.executar();

        expect(listar).toHaveBeenCalledOnce();
        expect(resultado).toEqual([]);
    });

    it('deve retornar as mesmas instâncias de reservas fornecidas pelo repositório', async () => {
        const resultado = await casoDeUso.executar();

        expect(resultado).toBe(reservasPersistidas);
        expect(resultado[0]).toBe(reservasPersistidas[0]);
        expect(resultado[1]).toBe(reservasPersistidas[1]);
    });
});
