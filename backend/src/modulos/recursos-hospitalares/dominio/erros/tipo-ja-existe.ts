import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';

export class TipoJaExiste extends ErroDeDominio {
    constructor(message = 'Já existe um tipo com esse nome.') {
        super(message);
    }
}
