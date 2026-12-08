import { describe, expect, it } from 'vitest';

import { ErroDeDominio } from '@/modulos/reservas/dominio/erros/erro-de-dominio';
import { ReservaNaoEncontrada } from '@/modulos/reservas/dominio/erros/reserva-nao-encontrada';

describe('ReservaNaoEncontrada', () => {
    it('deve construir a mensagem com o UUID informado', () => {
        const uuid = '550e8400-e29b-41d4-a716-446655440000';
        const erro = new ReservaNaoEncontrada(uuid);

        expect(erro.message).toBe(`Reserva com UUID "${uuid}" não foi encontrada.`);
    });

    it('deve possuir o nome da classe como nome do erro', () => {
        const erro = new ReservaNaoEncontrada('550e8400-e29b-41d4-a716-446655440000');

        expect(erro.name).toBe('ReservaNaoEncontrada');
    });

    it('deve ser uma instância de ErroDeDominio', () => {
        const erro = new ReservaNaoEncontrada('550e8400-e29b-41d4-a716-446655440000');

        expect(erro).toBeInstanceOf(ErroDeDominio);
    });
});
