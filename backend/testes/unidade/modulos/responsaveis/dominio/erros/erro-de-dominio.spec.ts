import { describe, expect, it } from 'vitest';

import { ErroDeDominio } from '@/modulos/responsaveis/dominio/erros/erro-de-dominio';
import { ResponsavelInvalido } from '@/modulos/responsaveis/dominio/erros/responsavel-invalido';

describe('ErroDeDominio', () => {
    it('deve herdar da classe Error', () => {
        const erro = new ResponsavelInvalido('Erro de domínio.');

        expect(erro).toBeInstanceOf(Error);
    });

    it('deve permitir identificar erros específicos como erros de domínio', () => {
        const erro = new ResponsavelInvalido('Erro de domínio.');

        expect(erro).toBeInstanceOf(ErroDeDominio);
    });

    it('deve definir o nome da classe concreta como nome do erro', () => {
        const erro = new ResponsavelInvalido('Erro de domínio.');

        expect(erro.name).toBe('ResponsavelInvalido');
    });

    it('deve preservar a mensagem recebida pela classe base', () => {
        const mensagem = 'Erro de domínio.';
        const erro = new ResponsavelInvalido(mensagem);

        expect(erro.message).toBe(mensagem);
    });
});
