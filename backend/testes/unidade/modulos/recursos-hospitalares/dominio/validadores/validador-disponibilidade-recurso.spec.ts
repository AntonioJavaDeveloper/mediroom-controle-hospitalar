import { describe, expect, it } from 'vitest';

import { RecursoHospitalarInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-invalido';
import { ValidadorDisponibilidadeRecurso } from '@/modulos/recursos-hospitalares/dominio/validadores/validador-disponibilidade-recurso';

describe('ValidadorDisponibilidadeRecurso', () => {
    describe('validarIndisponibilidade', () => {
        it('deve permitir a indisponibilidade de um recurso disponível', () => {
            expect(() =>
                ValidadorDisponibilidadeRecurso.validarIndisponibilidade(true),
            ).not.toThrow();
        });

        it('deve lançar erro quando o recurso já estiver indisponível', () => {
            expect(() => ValidadorDisponibilidadeRecurso.validarIndisponibilidade(false)).toThrow(
                new RecursoHospitalarInvalido('O recurso hospitalar já está indisponível.'),
            );
        });
    });

    describe('validarDisponibilidade', () => {
        it('deve permitir a disponibilidade de um recurso indisponível', () => {
            expect(() =>
                ValidadorDisponibilidadeRecurso.validarDisponibilidade(false),
            ).not.toThrow();
        });

        it('deve lançar erro quando o recurso já estiver disponível', () => {
            expect(() => ValidadorDisponibilidadeRecurso.validarDisponibilidade(true)).toThrow(
                new RecursoHospitalarInvalido('O recurso hospitalar já está disponível.'),
            );
        });
    });
});
