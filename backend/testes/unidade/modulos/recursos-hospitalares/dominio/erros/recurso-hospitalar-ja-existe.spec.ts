import { describe, expect, it } from 'vitest';

import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';
import { RecursoHospitalarJaExiste } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-ja-existe';

describe('RecursoHospitalarJaExiste', () => {
    it('deve construir a mensagem com o patrimônio informado', () => {
        const patrimonio = 'PAT-001';
        const erro = new RecursoHospitalarJaExiste(patrimonio);

        expect(erro.message).toBe(
            `Já existe um recurso hospitalar com o patrimônio "${patrimonio}".`,
        );
    });

    it('deve possuir o nome da classe como nome do erro', () => {
        const erro = new RecursoHospitalarJaExiste('PAT-001');

        expect(erro.name).toBe('RecursoHospitalarJaExiste');
    });

    it('deve ser uma instância de ErroDeDominio', () => {
        const erro = new RecursoHospitalarJaExiste('PAT-001');

        expect(erro).toBeInstanceOf(ErroDeDominio);
    });
});
