import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';

export class RecursoHospitalarNaoEncontrado extends ErroDeDominio {
    constructor(message = 'Recurso hospitalar não encontrado.') {
        super(message);
    }
}
