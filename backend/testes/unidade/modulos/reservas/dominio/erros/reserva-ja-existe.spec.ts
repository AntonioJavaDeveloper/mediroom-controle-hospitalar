import { describe, expect, it } from 'vitest';

import { ErroDeDominio } from '@/modulos/reservas/dominio/erros/erro-de-dominio';
import { ReservaJaExiste } from '@/modulos/reservas/dominio/erros/reserva-ja-existe';

describe('ReservaJaExiste', () => {
    it('deve construir a mensagem com o identificador do recurso informado', () => {
        const recursoId = 123;
        const erro = new ReservaJaExiste(recursoId);

        expect(erro.message).toBe(
            `O recurso de identificador "${recursoId}" já possui uma reserva ativa.`,
        );
    });

    it('deve possuir o nome da classe como nome do erro', () => {
        const erro = new ReservaJaExiste(123);

        expect(erro.name).toBe('ReservaJaExiste');
    });

    it('deve ser uma instância de ErroDeDominio', () => {
        const erro = new ReservaJaExiste(123);

        expect(erro).toBeInstanceOf(ErroDeDominio);
    });
});
