import { ErroDeDominio } from '@/modulos/reservas/dominio/erros/erro-de-dominio';

export class ReservaInvalida extends ErroDeDominio {
    constructor(message: string) {
        super(message);
    }
}
