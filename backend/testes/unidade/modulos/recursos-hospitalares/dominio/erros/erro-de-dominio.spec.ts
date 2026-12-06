import { describe, expect, it } from 'vitest';

import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';
import { RecursoHospitalarInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-invalido';

describe('ErroDeDominio', () => {
    it('deve herdar da classe Error', () => {
        const erro = new RecursoHospitalarInvalido('Erro de domínio.');

        expect(erro).toBeInstanceOf(Error);
    });

    it('deve permitir identificar erros específicos como erros de domínio', () => {
        const erro = new RecursoHospitalarInvalido('Erro de domínio.');

        expect(erro).toBeInstanceOf(ErroDeDominio);
    });

    it('deve definir o nome da classe concreta como nome do erro', () => {
        const erro = new RecursoHospitalarInvalido('Erro de domínio.');

        expect(erro.name).toBe('RecursoHospitalarInvalido');
    });

    it('deve preservar a mensagem recebida pela classe base', () => {
        const mensagem = 'Erro de domínio.';
        const erro = new RecursoHospitalarInvalido(mensagem);

        expect(erro.message).toBe(mensagem);
    });
});
