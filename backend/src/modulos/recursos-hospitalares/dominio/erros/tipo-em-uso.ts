import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';

export class TipoEmUso extends ErroDeDominio {
    constructor(message = 'Existe associação com esse nome de recurso o tipo em questão.') {
        super(message);
    }
}
