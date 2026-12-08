import { describe, expect, it } from 'vitest';

import { NormalizadorReserva } from '@/modulos/reservas/dominio/normalizadores/normalizador-reserva';

describe('NormalizadorReserva', () => {
    describe('normalizarProcedimento', () => {
        it('deve remover espaços do início e do fim', () => {
            const resultado = NormalizadorReserva.normalizarProcedimento(
                '  Consulta cardiológica  ',
            );

            expect(resultado).toBe('Consulta cardiológica');
        });

        it('deve substituir múltiplos espaços por um único espaço', () => {
            const resultado = NormalizadorReserva.normalizarProcedimento(
                'Consulta    cardiológica',
            );

            expect(resultado).toBe('Consulta cardiológica');
        });

        it('deve substituir tabulações por um único espaço', () => {
            const resultado = NormalizadorReserva.normalizarProcedimento(
                'Consulta\t\tcardiológica',
            );

            expect(resultado).toBe('Consulta cardiológica');
        });

        it('deve substituir quebras de linha por um único espaço', () => {
            const resultado = NormalizadorReserva.normalizarProcedimento(
                'Consulta\n\ncardiológica',
            );

            expect(resultado).toBe('Consulta cardiológica');
        });

        it('deve normalizar uma combinação de espaços, tabulações e quebras de linha', () => {
            const resultado = NormalizadorReserva.normalizarProcedimento(
                '  Consulta \t\n cardiológica  ',
            );

            expect(resultado).toBe('Consulta cardiológica');
        });

        it('deve retornar uma string vazia quando receber somente espaços em branco', () => {
            const resultado = NormalizadorReserva.normalizarProcedimento('   \t\n   ');

            expect(resultado).toBe('');
        });

        it('deve preservar letras maiúsculas, minúsculas e acentos', () => {
            const resultado = NormalizadorReserva.normalizarProcedimento(
                '  Ressonância Magnética do Coração  ',
            );

            expect(resultado).toBe('Ressonância Magnética do Coração');
        });

        it('deve preservar uma string que já esteja normalizada', () => {
            const resultado = NormalizadorReserva.normalizarProcedimento('Consulta cardiológica');

            expect(resultado).toBe('Consulta cardiológica');
        });
    });
});
