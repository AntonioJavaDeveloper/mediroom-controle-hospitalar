export interface Reservas {
    id: number;
    recurso_id: number;
    responsavel_id: number;
    procedimento: string;
    data_retirada: Date;
    data_devolucao: Date | null;
}

export type CriarReserva = Pick<
    Reservas,
    'recurso_id' | 'responsavel_id' | 'procedimento'
>;