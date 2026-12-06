import { describe, expect, it } from 'vitest';

import { ErroDeDominio } from '@/modulos/responsaveis/dominio/erros/erro-de-dominio';
import { ResponsavelInvalido } from '@/modulos/responsaveis/dominio/erros/responsavel-invalido';

describe('ResponsavelInvalido', () => {
    it('deve preservar a mensagem recebida', () => {
        const mensagem = 'As credenciais informadas são inválidas.';
        const erro = new ResponsavelInvalido(mensagem);

        expect(erro.message).toBe(mensagem);
    });

    it('deve possuir o nome da classe como nome do erro', () => {
        const erro = new ResponsavelInvalido('Erro de domínio.');

        expect(erro.name).toBe('ResponsavelInvalido');
    });

    it('deve ser uma instância de ErroDeDominio', () => {
        const erro = new ResponsavelInvalido('Erro de domínio.');

        expect(erro).toBeInstanceOf(ErroDeDominio);
    });
});
