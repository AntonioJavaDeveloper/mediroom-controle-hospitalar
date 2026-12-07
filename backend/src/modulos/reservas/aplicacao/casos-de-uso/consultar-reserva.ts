import type { Reservas } from '@/modulos/reservas/dominio/repositorios/reservas';
import { Reserva } from '@/modulos/reservas/dominio/agregados/reserva';
import { ReservaNaoEncontrada } from '@/modulos/reservas/dominio/erros/reserva-nao-encontrada';

export class ConsultarReserva {
    constructor(private readonly reservas: Reservas) {}

    async executar(uuid: string): Promise<Reserva> {
        const reserva = await this.reservas.buscarPorUuid(uuid);

        if (!reserva) {
            throw new ReservaNaoEncontrada(uuid);
        }

        return reserva;
    }
}
