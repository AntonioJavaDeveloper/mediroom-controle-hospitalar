import { describe, expect, it } from 'vitest';

import { ErroDeDominio } from '@/modulos/reservas/dominio/erros/erro-de-dominio';
import { ReservaInvalida } from '@/modulos/reservas/dominio/erros/reserva-invalida';

describe('ReservaInvalida', () => {
    it('deve preservar a mensagem recebida', () => {
        const mensagem = 'Os dados da reserva são inválidos.';
        const erro = new ReservaInvalida(mensagem);

        expect(erro.message).toBe(mensagem);
    });

    it('deve possuir o nome da classe como nome do erro', () => {
        const erro = new ReservaInvalida('Erro de domínio.');

        expect(erro.name).toBe('ReservaInvalida');
    });

    it('deve ser uma instância de ErroDeDominio', () => {
        const erro = new ReservaInvalida('Erro de domínio.');

        expect(erro).toBeInstanceOf(ErroDeDominio);
    });
});
