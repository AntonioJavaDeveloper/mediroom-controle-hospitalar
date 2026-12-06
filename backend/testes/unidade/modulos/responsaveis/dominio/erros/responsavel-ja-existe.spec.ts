import { describe, expect, it } from 'vitest';

import { ErroDeDominio } from '@/modulos/responsaveis/dominio/erros/erro-de-dominio';
import { ResponsavelJaExiste } from '@/modulos/responsaveis/dominio/erros/responsavel-ja-existe';

describe('ResponsavelJaExiste', () => {
    it('deve construir a mensagem com as credenciais informadas', () => {
        const credenciais = 'CRM-12345';
        const erro = new ResponsavelJaExiste(credenciais);

        expect(erro.message).toBe(`Já existe um responsável com as credenciais "${credenciais}".`);
    });

    it('deve possuir o nome da classe como nome do erro', () => {
        const erro = new ResponsavelJaExiste('CRM-12345');

        expect(erro.name).toBe('ResponsavelJaExiste');
    });

    it('deve ser uma instância de ErroDeDominio', () => {
        const erro = new ResponsavelJaExiste('CRM-12345');

        expect(erro).toBeInstanceOf(ErroDeDominio);
    });
});
