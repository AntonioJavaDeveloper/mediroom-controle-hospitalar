import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';

export class RecursoHospitalarInvalido extends ErroDeDominio {
    constructor(message: string) {
        super(message);
    }
}
