export interface Responsavel {
    id: number;
    nome: string;
    credenciais: string;
    setor: string;
}

export type CriarResponsavel = Omit<Responsavel, 'id'>;