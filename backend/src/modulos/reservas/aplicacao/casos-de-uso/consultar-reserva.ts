import type { ConsultasReservas } from '@/modulos/reservas/aplicacao/contratos/consultas-reservas';
import type { ReservaConsulta } from '@/modulos/reservas/aplicacao/dtos/reserva-consulta';
import { ReservaNaoEncontrada } from '@/modulos/reservas/dominio/erros/reserva-nao-encontrada';

export class ConsultarReserva {
    constructor(private readonly consultas: ConsultasReservas) {}

    async executar(uuid: string): Promise<ReservaConsulta> {
        const reserva = await this.consultas.buscarPorUuid(uuid);

        if (!reserva) {
            throw new ReservaNaoEncontrada(uuid);
        }

        return reserva;
    }
}
