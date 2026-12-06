import { ErroDeDominio } from '@/modulos/reservas/dominio/erros/erro-de-dominio';

export class ReservaJaExiste extends ErroDeDominio {
    constructor(recursoId: number) {
        super(`O recurso de identificador "${recursoId}" já possui uma reserva ativa.`);
    }
}
