import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';

export class RecursoHospitalarJaExiste extends ErroDeDominio {
    constructor(patrimonio: string) {
        super(`Já existe um recurso hospitalar com o patrimônio "${patrimonio}".`);
    }
}
