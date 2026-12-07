import { ErroDeDominio } from '@/modulos/reservas/dominio/erros/erro-de-dominio';

export class RecursoHospitalarIndisponivel extends ErroDeDominio {
    constructor(uuid: string) {
        super(`Recurso hospitalar com UUID "${uuid}" está indisponível.`);
    }
}
