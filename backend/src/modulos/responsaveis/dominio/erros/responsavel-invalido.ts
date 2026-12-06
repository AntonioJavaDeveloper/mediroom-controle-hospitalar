import { ErroDeDominio } from '@/modulos/responsaveis/dominio/erros/erro-de-dominio';

export class ResponsavelInvalido extends ErroDeDominio {
    constructor(message: string) {
        super(message);
    }
}
