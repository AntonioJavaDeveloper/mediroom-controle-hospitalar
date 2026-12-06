import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';

export class RecursoHospitalarNaoEncontrado extends ErroDeDominio {
    constructor(uuid: string) {
        super(`Recurso hospitalar com UUID "${uuid}" não foi encontrado.`);
    }
}
