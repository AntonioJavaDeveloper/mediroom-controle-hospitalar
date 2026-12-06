import { describe, expect, it } from 'vitest';

import { RecursoHospitalarInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-invalido';
import { ValidadorRecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/validadores/validador-recurso-hospitalar';

describe('ValidadorRecursoHospitalar', () => {
    describe('validarNome', () => {
        it('deve aceitar um nome válido', () => {
            expect(() => ValidadorRecursoHospitalar.validarNome('Monitor cardíaco')).not.toThrow();
        });

        it('deve aceitar um nome com exatamente 50 caracteres', () => {
            expect(() => ValidadorRecursoHospitalar.validarNome('A'.repeat(50))).not.toThrow();
        });

        it('deve lançar erro quando o nome estiver vazio', () => {
            expect(() => ValidadorRecursoHospitalar.validarNome('')).toThrow(
                new RecursoHospitalarInvalido('O nome do recurso hospitalar é obrigatório.'),
            );
        });

        it('deve lançar erro quando o nome ultrapassar 50 caracteres', () => {
            expect(() => ValidadorRecursoHospitalar.validarNome('A'.repeat(51))).toThrow(
                new RecursoHospitalarInvalido(
                    'O nome do recurso hospitalar deve possuir no máximo 50 caracteres.',
                ),
            );
        });

        it('deve considerar caracteres Unicode na contagem do limite', () => {
            expect(() => ValidadorRecursoHospitalar.validarNome('A'.repeat(50))).not.toThrow();

            expect(() => ValidadorRecursoHospitalar.validarNome('A'.repeat(51))).toThrow(
                new RecursoHospitalarInvalido(
                    'O nome do recurso hospitalar deve possuir no máximo 50 caracteres.',
                ),
            );
        });

        it('deve aceitar nome composto somente por espaços', () => {
            expect(() => ValidadorRecursoHospitalar.validarNome('   ')).not.toThrow();
        });
    });

    describe('validarId', () => {
        it('deve aceitar um identificador inteiro positivo', () => {
            expect(() => ValidadorRecursoHospitalar.validarId(1)).not.toThrow();
        });

        it('deve aceitar o maior inteiro seguro', () => {
            expect(() =>
                ValidadorRecursoHospitalar.validarId(Number.MAX_SAFE_INTEGER),
            ).not.toThrow();
        });

        it('deve lançar erro quando o identificador for zero', () => {
            expect(() => ValidadorRecursoHospitalar.validarId(0)).toThrow(
                new RecursoHospitalarInvalido(
                    'O identificador interno do recurso hospitalar deve ser um inteiro positivo.',
                ),
            );
        });

        it('deve lançar erro quando o identificador for negativo', () => {
            expect(() => ValidadorRecursoHospitalar.validarId(-1)).toThrow(
                new RecursoHospitalarInvalido(
                    'O identificador interno do recurso hospitalar deve ser um inteiro positivo.',
                ),
            );
        });

        it('deve lançar erro quando o identificador for decimal', () => {
            expect(() => ValidadorRecursoHospitalar.validarId(1.5)).toThrow(
                new RecursoHospitalarInvalido(
                    'O identificador interno do recurso hospitalar deve ser um inteiro positivo.',
                ),
            );
        });

        it('deve lançar erro quando o identificador não for um número seguro', () => {
            expect(() => ValidadorRecursoHospitalar.validarId(Number.MAX_SAFE_INTEGER + 1)).toThrow(
                new RecursoHospitalarInvalido(
                    'O identificador interno do recurso hospitalar deve ser um inteiro positivo.',
                ),
            );
        });

        it('deve lançar erro quando o identificador for NaN', () => {
            expect(() => ValidadorRecursoHospitalar.validarId(Number.NaN)).toThrow(
                new RecursoHospitalarInvalido(
                    'O identificador interno do recurso hospitalar deve ser um inteiro positivo.',
                ),
            );
        });

        it('deve lançar erro quando o identificador for infinito', () => {
            expect(() => ValidadorRecursoHospitalar.validarId(Number.POSITIVE_INFINITY)).toThrow(
                new RecursoHospitalarInvalido(
                    'O identificador interno do recurso hospitalar deve ser um inteiro positivo.',
                ),
            );
        });
    });

    describe('validarUuid', () => {
        it('deve aceitar um UUID válido em letras minúsculas', () => {
            expect(() =>
                ValidadorRecursoHospitalar.validarUuid('550e8400-e29b-41d4-a716-446655440000'),
            ).not.toThrow();
        });

        it('deve aceitar um UUID válido em letras maiúsculas', () => {
            expect(() =>
                ValidadorRecursoHospitalar.validarUuid('550E8400-E29B-41D4-A716-446655440000'),
            ).not.toThrow();
        });

        it('deve lançar erro quando o UUID estiver vazio', () => {
            expect(() => ValidadorRecursoHospitalar.validarUuid('')).toThrow(
                new RecursoHospitalarInvalido('O UUID do recurso hospitalar é inválido.'),
            );
        });

        it('deve lançar erro quando o UUID possuir tamanho incorreto', () => {
            expect(() => ValidadorRecursoHospitalar.validarUuid('550e8400-e29b-41d4')).toThrow(
                new RecursoHospitalarInvalido('O UUID do recurso hospitalar é inválido.'),
            );
        });

        it('deve lançar erro quando o UUID possuir caracteres inválidos', () => {
            expect(() =>
                ValidadorRecursoHospitalar.validarUuid('550e8400-e29b-41d4-a716-44665544000g'),
            ).toThrow(new RecursoHospitalarInvalido('O UUID do recurso hospitalar é inválido.'));
        });

        it('deve lançar erro quando o UUID não possuir os separadores esperados', () => {
            expect(() =>
                ValidadorRecursoHospitalar.validarUuid('550e8400e29b41d4a716446655440000'),
            ).toThrow(new RecursoHospitalarInvalido('O UUID do recurso hospitalar é inválido.'));
        });
    });

    describe('validarDisponibilidade', () => {
        it('deve aceitar a disponibilidade verdadeira', () => {
            expect(() => ValidadorRecursoHospitalar.validarDisponibilidade(true)).not.toThrow();
        });

        it('deve aceitar a disponibilidade falsa', () => {
            expect(() => ValidadorRecursoHospitalar.validarDisponibilidade(false)).not.toThrow();
        });

        it('deve lançar erro quando a disponibilidade não for um booleano', () => {
            expect(() =>
                ValidadorRecursoHospitalar.validarDisponibilidade('true' as unknown as boolean),
            ).toThrow(
                new RecursoHospitalarInvalido(
                    'A disponibilidade do recurso hospitalar deve ser um valor booleano.',
                ),
            );
        });

        it('deve lançar erro quando a disponibilidade for nula', () => {
            expect(() =>
                ValidadorRecursoHospitalar.validarDisponibilidade(null as unknown as boolean),
            ).toThrow(
                new RecursoHospitalarInvalido(
                    'A disponibilidade do recurso hospitalar deve ser um valor booleano.',
                ),
            );
        });

        it('deve lançar erro quando a disponibilidade for indefinida', () => {
            expect(() =>
                ValidadorRecursoHospitalar.validarDisponibilidade(undefined as unknown as boolean),
            ).toThrow(
                new RecursoHospitalarInvalido(
                    'A disponibilidade do recurso hospitalar deve ser um valor booleano.',
                ),
            );
        });
    });
});
