import { describe, expect, it } from 'vitest';

import { ReservaInvalida } from '@/modulos/reservas/dominio/erros/reserva-invalida';
import { ValidadorReserva } from '@/modulos/reservas/dominio/validadores/validador-reserva';

describe('ValidadorReserva', () => {
    describe('validarId', () => {
        it('não deve lançar erro para um identificador inteiro positivo', () => {
            expect(() => ValidadorReserva.validarId(1)).not.toThrow();
        });

        it('não deve lançar erro para o maior inteiro seguro positivo', () => {
            expect(() => ValidadorReserva.validarId(Number.MAX_SAFE_INTEGER)).not.toThrow();
        });

        it('deve lançar erro para um identificador igual a zero', () => {
            expect(() => ValidadorReserva.validarId(0)).toThrow(
                new ReservaInvalida(
                    'O identificador interno da reserva deve ser um inteiro positivo.',
                ),
            );
        });

        it('deve lançar erro para um identificador negativo', () => {
            expect(() => ValidadorReserva.validarId(-1)).toThrow(
                'O identificador interno da reserva deve ser um inteiro positivo.',
            );
        });

        it('deve lançar erro para um identificador decimal', () => {
            expect(() => ValidadorReserva.validarId(1.5)).toThrow(ReservaInvalida);
        });

        it('deve lançar erro para NaN', () => {
            expect(() => ValidadorReserva.validarId(Number.NaN)).toThrow(ReservaInvalida);
        });

        it('deve lançar erro para Infinity', () => {
            expect(() => ValidadorReserva.validarId(Number.POSITIVE_INFINITY)).toThrow(
                ReservaInvalida,
            );
        });

        it('deve lançar erro para um número maior que o inteiro seguro', () => {
            expect(() => ValidadorReserva.validarId(Number.MAX_SAFE_INTEGER + 1)).toThrow(
                ReservaInvalida,
            );
        });
    });

    describe('validarIdRecurso', () => {
        it('não deve lançar erro para um identificador de recurso inteiro positivo', () => {
            expect(() => ValidadorReserva.validarIdRecurso(1)).not.toThrow();
        });

        it('deve lançar erro para um identificador de recurso igual a zero', () => {
            expect(() => ValidadorReserva.validarIdRecurso(0)).toThrow(
                'O identificador interno do recurso deve ser um inteiro positivo.',
            );
        });

        it('deve lançar erro para um identificador de recurso negativo', () => {
            expect(() => ValidadorReserva.validarIdRecurso(-1)).toThrow(ReservaInvalida);
        });

        it('deve lançar erro para um identificador de recurso decimal', () => {
            expect(() => ValidadorReserva.validarIdRecurso(1.5)).toThrow(ReservaInvalida);
        });

        it('deve lançar erro para um identificador de recurso maior que o inteiro seguro', () => {
            expect(() => ValidadorReserva.validarIdRecurso(Number.MAX_SAFE_INTEGER + 1)).toThrow(
                ReservaInvalida,
            );
        });
    });

    describe('validarIdResponsavel', () => {
        it('não deve lançar erro para um identificador de responsável inteiro positivo', () => {
            expect(() => ValidadorReserva.validarIdResponsavel(1)).not.toThrow();
        });

        it('deve lançar erro para um identificador de responsável igual a zero', () => {
            expect(() => ValidadorReserva.validarIdResponsavel(0)).toThrow(
                'O identificador interno do responsável deve ser um inteiro positivo.',
            );
        });

        it('deve lançar erro para um identificador de responsável negativo', () => {
            expect(() => ValidadorReserva.validarIdResponsavel(-1)).toThrow(ReservaInvalida);
        });

        it('deve lançar erro para um identificador de responsável decimal', () => {
            expect(() => ValidadorReserva.validarIdResponsavel(1.5)).toThrow(ReservaInvalida);
        });

        it('deve lançar erro para um identificador de responsável maior que o inteiro seguro', () => {
            expect(() =>
                ValidadorReserva.validarIdResponsavel(Number.MAX_SAFE_INTEGER + 1),
            ).toThrow(ReservaInvalida);
        });
    });

    describe('validarUuid', () => {
        it('não deve lançar erro para um UUID válido em letras minúsculas', () => {
            expect(() =>
                ValidadorReserva.validarUuid('550e8400-e29b-41d4-a716-446655440000'),
            ).not.toThrow();
        });

        it('não deve lançar erro para um UUID válido em letras maiúsculas', () => {
            expect(() =>
                ValidadorReserva.validarUuid('550E8400-E29B-41D4-A716-446655440000'),
            ).not.toThrow();
        });

        it('deve lançar erro para um UUID vazio', () => {
            expect(() => ValidadorReserva.validarUuid('')).toThrow('O UUID da reserva é inválido.');
        });

        it('deve lançar erro para um UUID com quantidade incorreta de caracteres', () => {
            expect(() => ValidadorReserva.validarUuid('550e8400-e29b-41d4-a716')).toThrow(
                ReservaInvalida,
            );
        });

        it('deve lançar erro para um UUID com caracteres não hexadecimais', () => {
            expect(() =>
                ValidadorReserva.validarUuid('550e8400-e29b-41d4-a716-44665544ZZZZ'),
            ).toThrow(ReservaInvalida);
        });

        it('deve lançar erro para um UUID sem os separadores esperados', () => {
            expect(() => ValidadorReserva.validarUuid('550e8400e29b41d4a716446655440000')).toThrow(
                ReservaInvalida,
            );
        });
    });

    describe('validarProcedimento', () => {
        it('não deve lançar erro para um procedimento válido', () => {
            expect(() =>
                ValidadorReserva.validarProcedimento('Consulta cardiológica'),
            ).not.toThrow();
        });

        it('não deve lançar erro para um procedimento com exatamente 30 caracteres', () => {
            expect(() => ValidadorReserva.validarProcedimento('A'.repeat(30))).not.toThrow();
        });

        it('deve lançar erro para um procedimento vazio', () => {
            expect(() => ValidadorReserva.validarProcedimento('')).toThrow(
                'O procedimento da reserva é obrigatório.',
            );
        });

        it('deve lançar erro para um procedimento com mais de 30 caracteres', () => {
            expect(() => ValidadorReserva.validarProcedimento('A'.repeat(31))).toThrow(
                'O procedimento da reserva deve possuir no máximo 30 caracteres.',
            );
        });

        it('deve contar caracteres Unicode por pontos de código', () => {
            expect(() => ValidadorReserva.validarProcedimento('😀'.repeat(30))).not.toThrow();
            expect(() => ValidadorReserva.validarProcedimento('😀'.repeat(31))).toThrow(
                'O procedimento da reserva deve possuir no máximo 30 caracteres.',
            );
        });

        it('não deve lançar erro para um procedimento composto somente por espaços', () => {
            expect(() => ValidadorReserva.validarProcedimento('   ')).not.toThrow();
        });
    });

    describe('validarData', () => {
        it('não deve lançar erro para uma data válida', () => {
            expect(() =>
                ValidadorReserva.validarData(new Date('2026-12-06'), 'retirada'),
            ).not.toThrow();
        });

        it('deve lançar erro para uma data inválida', () => {
            expect(() =>
                ValidadorReserva.validarData(new Date('data inválida'), 'retirada'),
            ).toThrow('A retirada da reserva é inválida.');
        });

        it('deve lançar erro quando o valor recebido não for uma instância de Date', () => {
            const dataInvalida = null as unknown as Date;

            expect(() => ValidadorReserva.validarData(dataInvalida, 'retirada')).toThrow(
                'A retirada da reserva é inválida.',
            );
        });
    });

    describe('validarDataDevolucao', () => {
        it('não deve lançar erro quando a devolução for posterior à retirada', () => {
            const dataRetirada = new Date('2026-12-06T08:00:00');
            const dataDevolucao = new Date('2026-12-06T10:00:00');

            expect(() =>
                ValidadorReserva.validarDataDevolucao(dataRetirada, dataDevolucao),
            ).not.toThrow();
        });

        it('não deve lançar erro quando a devolução ocorrer no mesmo instante da retirada', () => {
            const dataRetirada = new Date('2026-12-06T08:00:00');
            const dataDevolucao = new Date('2026-12-06T08:00:00');

            expect(() =>
                ValidadorReserva.validarDataDevolucao(dataRetirada, dataDevolucao),
            ).not.toThrow();
        });

        it('deve lançar erro quando a devolução for anterior à retirada', () => {
            const dataRetirada = new Date('2026-12-06T10:00:00');
            const dataDevolucao = new Date('2026-12-06T08:00:00');

            expect(() =>
                ValidadorReserva.validarDataDevolucao(dataRetirada, dataDevolucao),
            ).toThrow('A data de devolução não pode ser anterior à data de retirada.');
        });

        it('deve lançar erro quando a data de retirada for inválida', () => {
            const dataRetirada = new Date('data inválida');
            const dataDevolucao = new Date('2026-12-06T10:00:00');

            expect(() =>
                ValidadorReserva.validarDataDevolucao(dataRetirada, dataDevolucao),
            ).toThrow('A data de retirada da reserva é inválida.');
        });

        it('deve lançar erro quando a data de devolução for inválida', () => {
            const dataRetirada = new Date('2026-12-06T08:00:00');
            const dataDevolucao = new Date('data inválida');

            expect(() =>
                ValidadorReserva.validarDataDevolucao(dataRetirada, dataDevolucao),
            ).toThrow('A data de devolução da reserva é inválida.');
        });
    });
});
