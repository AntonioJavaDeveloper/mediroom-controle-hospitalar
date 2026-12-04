import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';

export class NomeRecursoEmUso extends ErroDeDominio {
    constructor(message = 'Existe associação com esse nome de recurso em questão.') {
        super(message);
    }
}
