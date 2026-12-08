import { ErroDeDominio } from '@/modulos/responsaveis/dominio/erros/erro-de-dominio';

export class ResponsavelJaExiste extends ErroDeDominio {
    constructor(credenciais: string) {
        super(`Já existe um responsável com as credenciais "${credenciais}".`);
    }
}
