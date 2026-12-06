import { ErroDeDominio } from '@/modulos/reservas/dominio/erros/erro-de-dominio';

export class ReservaNaoEncontrada extends ErroDeDominio {
    constructor(uuid: string) {
        super(`Reserva com UUID "${uuid}" não foi encontrada.`);
    }
}
