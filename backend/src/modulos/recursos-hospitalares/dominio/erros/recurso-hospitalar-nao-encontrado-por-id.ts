import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';

export class RecursoHospitalarNaoEncontradoPorId extends ErroDeDominio {
    constructor(id: number) {
        super(`Recurso hospitalar com identificador "${id}" não foi encontrado.`);
    }
}
