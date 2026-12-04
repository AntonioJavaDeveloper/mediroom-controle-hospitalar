import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';

export class NomeRecursoInvalido extends ErroDeDominio {
    constructor(message: string) {
        super(message);
    }
}
