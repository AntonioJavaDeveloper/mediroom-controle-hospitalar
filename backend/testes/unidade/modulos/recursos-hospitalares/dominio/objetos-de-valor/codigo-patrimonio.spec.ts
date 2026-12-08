import { describe, expect, it } from 'vitest';

import { CodigoPatrimonio } from '@/modulos/recursos-hospitalares/dominio/objetos-de-valor/codigo-patrimonio';
import { RecursoHospitalarInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-invalido';

describe('CodigoPatrimonio', () => {
    describe('criar', () => {
        it('deve criar um código de patrimônio válido', () => {
            const patrimonio = CodigoPatrimonio.criar('PAT-001');

            expect(patrimonio).toBeInstanceOf(CodigoPatrimonio);
        });

        it('deve remover espaços no início e no final do código', () => {
            const patrimonio = CodigoPatrimonio.criar('  PAT-001  ');

            expect(patrimonio.obterValor()).toBe('PAT-001');
        });

        it('deve preservar os espaços internos do código', () => {
            const patrimonio = CodigoPatrimonio.criar('PAT 001');

            expect(patrimonio.obterValor()).toBe('PAT 001');
        });

        it('deve rejeitar um código vazio', () => {
            expect(() => CodigoPatrimonio.criar('')).toThrow(
                new RecursoHospitalarInvalido('O código do patrimônio é obrigatório.'),
            );
        });

        it('deve rejeitar um código contendo apenas espaços', () => {
            expect(() => CodigoPatrimonio.criar('   ')).toThrow(
                new RecursoHospitalarInvalido('O código do patrimônio é obrigatório.'),
            );
        });

        it('deve aceitar um código com exatamente 20 caracteres', () => {
            const patrimonio = CodigoPatrimonio.criar('12345678901234567890');

            expect(patrimonio.obterValor()).toBe('12345678901234567890');
        });

        it('deve rejeitar um código com mais de 20 caracteres', () => {
            expect(() => CodigoPatrimonio.criar('123456789012345678901')).toThrow(
                new RecursoHospitalarInvalido(
                    'O código do patrimônio deve possuir no máximo 20 caracteres.',
                ),
            );
        });

        it('deve considerar cada ponto de código Unicode como um caractere', () => {
            const patrimonio = CodigoPatrimonio.criar('A'.repeat(20));

            expect(patrimonio.obterValor()).toBe('A'.repeat(20));
        });

        it('deve rejeitar 21 pontos de código Unicode', () => {
            expect(() => CodigoPatrimonio.criar('A'.repeat(21))).toThrow(
                new RecursoHospitalarInvalido(
                    'O código do patrimônio deve possuir no máximo 20 caracteres.',
                ),
            );
        });
    });

    describe('obterValor', () => {
        it('deve retornar o código de patrimônio normalizado', () => {
            const patrimonio = CodigoPatrimonio.criar('  PAT-001  ');

            expect(patrimonio.obterValor()).toBe('PAT-001');
        });
    });

    describe('equals', () => {
        it('deve retornar true para códigos com o mesmo valor normalizado', () => {
            const primeiro = CodigoPatrimonio.criar('  PAT-001');
            const segundo = CodigoPatrimonio.criar('PAT-001  ');

            expect(primeiro.equals(segundo)).toBe(true);
        });

        it('deve retornar false para códigos com valores diferentes', () => {
            const primeiro = CodigoPatrimonio.criar('PAT-001');
            const segundo = CodigoPatrimonio.criar('PAT-002');

            expect(primeiro.equals(segundo)).toBe(false);
        });

        it('deve diferenciar códigos com letras maiúsculas e minúsculas', () => {
            const primeiro = CodigoPatrimonio.criar('PAT-001');
            const segundo = CodigoPatrimonio.criar('pat-001');

            expect(primeiro.equals(segundo)).toBe(false);
        });
    });
});
