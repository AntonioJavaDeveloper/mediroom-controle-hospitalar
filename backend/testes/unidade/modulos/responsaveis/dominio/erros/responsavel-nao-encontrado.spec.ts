import { describe, expect, it } from 'vitest';

import { ErroDeDominio } from '@/modulos/responsaveis/dominio/erros/erro-de-dominio';
import { ResponsavelNaoEncontrado } from '@/modulos/responsaveis/dominio/erros/responsavel-nao-encontrado';

describe('ResponsavelNaoEncontrado', () => {
    it('deve construir a mensagem com o UUID informado', () => {
        const uuid = '550e8400-e29b-41d4-a716-446655440000';
        const erro = new ResponsavelNaoEncontrado(uuid);

        expect(erro.message).toBe(`Responsável com UUID "${uuid}" não foi encontrado.`);
    });

    it('deve possuir o nome da classe como nome do erro', () => {
        const erro = new ResponsavelNaoEncontrado('550e8400-e29b-41d4-a716-446655440000');

        expect(erro.name).toBe('ResponsavelNaoEncontrado');
    });

    it('deve ser uma instância de ErroDeDominio', () => {
        const erro = new ResponsavelNaoEncontrado('550e8400-e29b-41d4-a716-446655440000');

        expect(erro).toBeInstanceOf(ErroDeDominio);
    });
});
