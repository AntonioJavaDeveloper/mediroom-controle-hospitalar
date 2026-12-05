export interface RecursoHospitalarResposta {
    id: number;
    nomeRecursoId: number;
    patrimonio: string;
    disponivel: boolean;
    descricao: string | null;
    localizacao: string | null;
}
