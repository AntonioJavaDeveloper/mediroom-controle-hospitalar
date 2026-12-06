import { describe, expect, it } from 'vitest';

import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';
import { RecursoHospitalarInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-invalido';

describe('RecursoHospitalarInvalido', () => {
    it('deve preservar a mensagem recebida', () => {
        const mensagem = 'O patrimônio informado é inválido.';
        const erro = new RecursoHospitalarInvalido(mensagem);

        expect(erro.message).toBe(mensagem);
    });

    it('deve possuir o nome da classe como nome do erro', () => {
        const erro = new RecursoHospitalarInvalido('Erro de domínio.');

        expect(erro.name).toBe('RecursoHospitalarInvalido');
    });

    it('deve ser uma instância de ErroDeDominio', () => {
        const erro = new RecursoHospitalarInvalido('Erro de domínio.');

        expect(erro).toBeInstanceOf(ErroDeDominio);
    });
});
