import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';

export class TipoNaoEncontrado extends ErroDeDominio {
    constructor(message = 'Tipo não encontrado.') {
        super(message);
    }
}
