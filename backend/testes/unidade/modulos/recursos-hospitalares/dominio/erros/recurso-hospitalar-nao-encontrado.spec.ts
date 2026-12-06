import { describe, expect, it } from 'vitest';

import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';
import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';

describe('RecursoHospitalarNaoEncontrado', () => {
    it('deve construir a mensagem com o UUID informado', () => {
        const uuid = '550e8400-e29b-41d4-a716-446655440000';
        const erro = new RecursoHospitalarNaoEncontrado(uuid);

        expect(erro.message).toBe(`Recurso hospitalar com UUID "${uuid}" não foi encontrado.`);
    });

    it('deve possuir o nome da classe como nome do erro', () => {
        const erro = new RecursoHospitalarNaoEncontrado('550e8400-e29b-41d4-a716-446655440000');

        expect(erro.name).toBe('RecursoHospitalarNaoEncontrado');
    });

    it('deve ser uma instância de ErroDeDominio', () => {
        const erro = new RecursoHospitalarNaoEncontrado('550e8400-e29b-41d4-a716-446655440000');

        expect(erro).toBeInstanceOf(ErroDeDominio);
    });
});
