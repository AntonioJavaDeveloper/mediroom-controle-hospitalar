export interface Recursos_Hospitalares {
    id: number;
    nome: string;
    patrimonio: string;
    disponivel: boolean;
}

export type CriarRecurso = Omit<Recursos_Hospitalares, 'id'>;

export type AtualizarRecurso = Partial<CriarRecurso>;