import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';

export class NomeRecursoJaExiste extends ErroDeDominio {
    constructor(message = 'Já existe um nome de recurso com esse nome.') {
        super(message);
    }
}
