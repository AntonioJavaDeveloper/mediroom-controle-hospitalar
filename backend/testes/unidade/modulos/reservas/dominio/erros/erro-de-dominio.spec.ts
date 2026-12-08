import { describe, expect, it } from 'vitest';

import { ErroDeDominio } from '@/modulos/reservas/dominio/erros/erro-de-dominio';
import { ReservaInvalida } from '@/modulos/reservas/dominio/erros/reserva-invalida';

describe('ErroDeDominio', () => {
    it('deve herdar da classe Error', () => {
        const erro = new ReservaInvalida('Erro de domínio.');

        expect(erro).toBeInstanceOf(Error);
    });

    it('deve permitir identificar erros específicos como erros de domínio', () => {
        const erro = new ReservaInvalida('Erro de domínio.');

        expect(erro).toBeInstanceOf(ErroDeDominio);
    });

    it('deve definir o nome da classe concreta como nome do erro', () => {
        const erro = new ReservaInvalida('Erro de domínio.');

        expect(erro.name).toBe('ReservaInvalida');
    });

    it('deve preservar a mensagem recebida pela classe base', () => {
        const mensagem = 'Erro de domínio.';
        const erro = new ReservaInvalida(mensagem);

        expect(erro.message).toBe(mensagem);
    });
});
