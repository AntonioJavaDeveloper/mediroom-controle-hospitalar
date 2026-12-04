import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';

export class RecursoHospitalarJaExiste extends ErroDeDominio {
    constructor(message = 'Já existe um recurso hospitalar com esse patrimônio.') {
        super(message);
    }
}
