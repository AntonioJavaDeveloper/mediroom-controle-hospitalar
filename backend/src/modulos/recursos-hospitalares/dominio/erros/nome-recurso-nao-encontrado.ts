import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';

export class NomeRecursoNaoEncontrado extends ErroDeDominio {
    constructor(message = 'Nome de recurso não encontrado.') {
        super(message);
    }
}
