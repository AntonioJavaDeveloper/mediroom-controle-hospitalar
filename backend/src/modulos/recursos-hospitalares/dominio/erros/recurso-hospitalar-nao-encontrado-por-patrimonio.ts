import { ErroDeDominio } from '@/modulos/recursos-hospitalares/dominio/erros/erro-de-dominio';

export class RecursoHospitalarNaoEncontradoPorPatrimonio extends ErroDeDominio {
    constructor(patrimonio: string) {
        super(`Recurso hospitalar com patrimônio "${patrimonio}" não foi encontrado.`);
    }
}
