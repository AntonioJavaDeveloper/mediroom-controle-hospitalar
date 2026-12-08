/** Linha da tabela recursos_hospitalares */
export interface Recurso {
  id: number;
  nome: string;
  patrimonio: string;  
  disponivel: boolean;
}

/** Linha da tabela responsavel (GET/POST /api/responsavel) */
export interface Responsavel {
  id: number;
  nome: string;
  credenciais: string;
  setor: string;
}

/** O que o front envia no POST /api/responsavel/criar */
export interface NovoResponsavel {
  nome: string;
  credenciais: string;
  setor: string;
}

/** Linha da tabela reservas */
export interface Reserva {
  id: number;
  recurso_id: number;
  responsavel_id?: number;     // usado no checkout novo; o back antigo não devolve
  responsavel: string;
  setor: string;              // ⚠️ confirmar com o back (pergunta 2)
  procedimento: string;        // ⚠️ confirmar com o back (pergunta 2)
  //observacao?: string;         // ⚠️ confirmar com o back (pergunta 2)
  data_retirada: string;       // ISO 8601
  data_devolucao: string | null; // null = ainda em uso
}

/** O que o front envia no POST /api/reservas/checkout */
export interface NovaRetirada {
  recurso_id: number;
  responsavel_id: number;
  procedimento: string;
  setor?: string;              // apoio da UI/mock; o back atual ignora
  observacao?: string;
}

/** O que o front envia no POST /api/recursos */
export interface NovoRecurso {
  nome: string;
  patrimonio: string;
  disponivel: boolean;
}

export type TipoRecurso = 'sala' | 'equipamento';

/** Enquanto o back não tiver coluna "tipo", descobrimos pelo prefixo do patrimônio (pergunta 3). */
export function tipoDoRecurso(recurso: Recurso): TipoRecurso {
  return recurso.patrimonio.startsWith('PAT-SC-')
    ? 'sala'
    : 'equipamento';
}
