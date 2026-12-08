export interface ReservaSaida {
    uuid: string;
    recursoUuid: string;
    responsavelUuid: string;
    procedimento: string;
    dataRetirada: string;
    dataDevolucao: string | null;
    ativa: boolean;
}
