export interface ReservaConsulta {
    uuid: string;
    recursoUuid: string;
    responsavelUuid: string;
    procedimento: string;
    dataRetirada: Date;
    dataDevolucao: Date | null;
    ativa: boolean;
}
