import { describe, expect, it } from 'vitest';

import { ResponsavelInvalido } from '@/modulos/responsaveis/dominio/erros/responsavel-invalido';
import { ValidadorResponsavel } from '@/modulos/responsaveis/dominio/validadores/validador-responsavel';

describe('ValidadorResponsavel', () => {
    describe('validarNome', () => {
        it('deve aceitar um nome válido', () => {
            expect(() => ValidadorResponsavel.validarNome('Maria Silva')).not.toThrow();
        });

        it('deve aceitar um nome com exatamente 50 caracteres', () => {
            expect(() => ValidadorResponsavel.validarNome('A'.repeat(50))).not.toThrow();
        });

        it('deve rejeitar um nome vazio', () => {
            expect(() => ValidadorResponsavel.validarNome('')).toThrow(
                new ResponsavelInvalido('O nome do responsável é obrigatório.'),
            );
        });

        it('deve rejeitar um nome com mais de 50 caracteres', () => {
            expect(() => ValidadorResponsavel.validarNome('A'.repeat(51))).toThrow(
                new ResponsavelInvalido(
                    'O nome do responsável deve possuir no máximo 50 caracteres.',
                ),
            );
        });

        it('deve contar corretamente caracteres Unicode', () => {
            expect(() => ValidadorResponsavel.validarNome('A'.repeat(50))).not.toThrow();
            expect(() => ValidadorResponsavel.validarNome('A'.repeat(51))).toThrow(
                ResponsavelInvalido,
            );
        });

        it('deve aceitar um nome composto apenas por espaços', () => {
            expect(() => ValidadorResponsavel.validarNome('   ')).not.toThrow();
        });
    });

    describe('validarCredenciais', () => {
        it('deve aceitar credenciais válidas', () => {
            expect(() => ValidadorResponsavel.validarCredenciais('CRM123456')).not.toThrow();
        });

        it('deve aceitar credenciais com exatamente 10 caracteres', () => {
            expect(() => ValidadorResponsavel.validarCredenciais('A'.repeat(10))).not.toThrow();
        });

        it('deve rejeitar credenciais vazias', () => {
            expect(() => ValidadorResponsavel.validarCredenciais('')).toThrow(
                new ResponsavelInvalido('As credenciais do responsável são obrigatórias.'),
            );
        });

        it('deve rejeitar credenciais com mais de 10 caracteres', () => {
            expect(() => ValidadorResponsavel.validarCredenciais('A'.repeat(11))).toThrow(
                new ResponsavelInvalido(
                    'As credenciais do responsável devem possuir no máximo 10 caracteres.',
                ),
            );
        });

        it('deve contar corretamente caracteres Unicode', () => {
            expect(() => ValidadorResponsavel.validarCredenciais('A'.repeat(10))).not.toThrow();

            expect(() => ValidadorResponsavel.validarCredenciais('A'.repeat(11))).toThrow(
                ResponsavelInvalido,
            );
        });

        it('deve aceitar credenciais compostas apenas por espaços', () => {
            expect(() => ValidadorResponsavel.validarCredenciais('   ')).not.toThrow();
        });
    });

    describe('validarSetor', () => {
        it('deve aceitar um setor válido', () => {
            expect(() => ValidadorResponsavel.validarSetor('Enfermagem')).not.toThrow();
        });

        it('deve aceitar um setor com exatamente 50 caracteres', () => {
            expect(() => ValidadorResponsavel.validarSetor('A'.repeat(50))).not.toThrow();
        });

        it('deve rejeitar um setor vazio', () => {
            expect(() => ValidadorResponsavel.validarSetor('')).toThrow(
                new ResponsavelInvalido('O setor do responsável é obrigatório.'),
            );
        });

        it('deve rejeitar um setor com mais de 50 caracteres', () => {
            expect(() => ValidadorResponsavel.validarSetor('A'.repeat(51))).toThrow(
                new ResponsavelInvalido(
                    'O setor do responsável deve possuir no máximo 50 caracteres.',
                ),
            );
        });

        it('deve contar corretamente caracteres Unicode', () => {
            expect(() => ValidadorResponsavel.validarSetor('A'.repeat(50))).not.toThrow();
            expect(() => ValidadorResponsavel.validarSetor('A'.repeat(51))).toThrow(
                ResponsavelInvalido,
            );
        });

        it('deve aceitar um setor composto apenas por espaços', () => {
            expect(() => ValidadorResponsavel.validarSetor('   ')).not.toThrow();
        });
    });

    describe('validarId', () => {
        it('deve aceitar um identificador inteiro positivo', () => {
            expect(() => ValidadorResponsavel.validarId(1)).not.toThrow();
        });

        it('deve aceitar o maior inteiro seguro', () => {
            expect(() => ValidadorResponsavel.validarId(Number.MAX_SAFE_INTEGER)).not.toThrow();
        });

        it.each([0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, NaN, Infinity, -Infinity])(
            'deve rejeitar o identificador inválido %s',
            (id) => {
                expect(() => ValidadorResponsavel.validarId(id)).toThrow(
                    new ResponsavelInvalido(
                        'O identificador interno do responsável deve ser um inteiro positivo.',
                    ),
                );
            },
        );
    });

    describe('validarUuid', () => {
        it('deve aceitar um UUID válido em letras minúsculas', () => {
            expect(() =>
                ValidadorResponsavel.validarUuid('550e8400-e29b-41d4-a716-446655440000'),
            ).not.toThrow();
        });

        it('deve aceitar um UUID válido em letras maiúsculas', () => {
            expect(() =>
                ValidadorResponsavel.validarUuid('550E8400-E29B-41D4-A716-446655440000'),
            ).not.toThrow();
        });

        it.each([
            '',
            '550e8400e29b41d4a716446655440000',
            '550e8400-e29b-41d4-a716-44665544000',
            '550e8400-e29b-41d4-a716-44665544000g',
            '550e8400_e29b_41d4_a716_446655440000',
        ])('deve rejeitar o UUID inválido "%s"', (uuid) => {
            expect(() => ValidadorResponsavel.validarUuid(uuid)).toThrow(
                new ResponsavelInvalido('O UUID do responsável é inválido.'),
            );
        });
    });
});
