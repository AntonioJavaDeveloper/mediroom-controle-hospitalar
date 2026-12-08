import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { ListarReservas } from '@/modulos/reservas/aplicacao/casos-de-uso/listar-reservas';
import type { ConsultasReservas } from '@/modulos/reservas/aplicacao/contratos/consultas-reservas';
import type { ReservaConsulta } from '@/modulos/reservas/aplicacao/dtos/reserva-consulta';

describe('ListarReservas', () => {
    let consultas: ConsultasReservas;
    let casoDeUso: ListarReservas;
    let listar: Mock<ConsultasReservas['listar']>;
    let reservasConsultadas: ReservaConsulta[];

    beforeEach(() => {
        reservasConsultadas = [
            {
                uuid: '550e8400-e29b-41d4-a716-446655440001',
                recursoUuid: '550e8400-e29b-41d4-a716-446655440010',
                responsavelUuid: '550e8400-e29b-41d4-a716-446655440020',
                procedimento: 'Cirurgia cardíaca',
                dataRetirada: new Date('2026-12-07T10:00:00.000Z'),
                dataDevolucao: null,
                ativa: true,
            },
            {
                uuid: '550e8400-e29b-41d4-a716-446655440002',
                recursoUuid: '550e8400-e29b-41d4-a716-446655440011',
                responsavelUuid: '550e8400-e29b-41d4-a716-446655440021',
                procedimento: 'Exame de imagem',
                dataRetirada: new Date('2026-12-07T11:00:00.000Z'),
                dataDevolucao: new Date('2026-12-07T12:00:00.000Z'),
                ativa: false,
            },
        ];

        listar = vi.fn(() => Promise.resolve({ itens: [], totalItens: 0 }));

        consultas = {
            buscarPorUuid: vi.fn(),
            listar,
        };

        casoDeUso = new ListarReservas(consultas);
    });

    it('deve listar as reservas e retornar os metadados da paginação', async () => {
        listar.mockResolvedValue({
            itens: reservasConsultadas,
            totalItens: 20,
        });

        const resultado = await casoDeUso.executar(2, 10);

        expect(resultado.itens).toHaveLength(2);
        expect(resultado.itens[0]?.uuid).toBe(reservasConsultadas[0]?.uuid);
        expect(resultado.itens[0]?.procedimento).toBe('Cirurgia cardíaca');
        expect(resultado.itens[0]?.ativa).toBe(true);

        expect(resultado.itens[1]?.uuid).toBe(reservasConsultadas[1]?.uuid);
        expect(resultado.itens[1]?.procedimento).toBe('Exame de imagem');
        expect(resultado.itens[1]?.ativa).toBe(false);

        expect(resultado.totalItens).toBe(20);

        expect(listar).toHaveBeenCalledOnce();
        expect(listar).toHaveBeenCalledWith(10, 10);
    });

    it('deve retornar uma página vazia quando não houver reservas cadastradas', async () => {
        const resultado = await casoDeUso.executar(1, 10);

        expect(resultado).toEqual({
            itens: [],
            totalItens: 0,
        });

        expect(listar).toHaveBeenCalledOnce();
        expect(listar).toHaveBeenCalledWith(0, 10);
    });

    it('deve preservar as mesmas projeções fornecidas pela consulta', async () => {
        listar.mockResolvedValue({
            itens: reservasConsultadas,
            totalItens: 2,
        });

        const resultado = await casoDeUso.executar(1, 10);

        expect(resultado.itens).toBe(reservasConsultadas);
        expect(resultado.itens[0]).toBe(reservasConsultadas[0]);
        expect(resultado.itens[1]).toBe(reservasConsultadas[1]);
    });
});
