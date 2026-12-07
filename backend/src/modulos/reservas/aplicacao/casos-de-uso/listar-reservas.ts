import type { Reserva } from '@/modulos/reservas/dominio/agregados/reserva';
import type { Reservas } from '@/modulos/reservas/dominio/repositorios/reservas';

export class ListarReservas {
    constructor(private readonly reservas: Reservas) {}

    async executar(): Promise<Reserva[]> {
        return this.reservas.listar();
    }
}
