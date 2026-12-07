import type { Reserva } from '@/modulos/reservas/dominio/agregados/reserva';

export interface Reservas {
    salvar(reserva: Reserva): Promise<Reserva>;

    atualizar(reserva: Reserva): Promise<Reserva | null>;

    buscarPorUuid(uuid: string): Promise<Reserva | null>;

    buscarPorUuidParaAtualizacao(uuid: string): Promise<Reserva | null>;

    buscarPorIdInterno(id: number): Promise<Reserva | null>;

    existeReservaAtivaParaRecurso(recursoId: number): Promise<boolean>;

    listar(): Promise<Reserva[]>;
}
