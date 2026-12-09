/** Linha da tabela recursos_hospitalares */
export interface Recurso {
  id: string;            // uuid do backend
  nome: string;
  patrimonio: string;
  disponivel: boolean;
}

/** Linha da tabela responsavel (GET/POST /responsaveis) */
export interface Responsavel {
  id: string;            // uuid do backend
  nome: string;
  credenciais: string;
  setor: string;
}

/** O que o front envia no POST /responsaveis */
export interface NovoResponsavel {
  nome: string;
  credenciais: string;
  setor: string;
}

/** Linha da tabela reservas, já com o responsável resolvido pelo front */
export interface Reserva {
  id: string;                    // uuid do backend
  recurso_id: string;            // uuid do recurso
  responsavel_id: string;        // uuid do responsável
  responsavel: string;           // nome resolvido (o back só devolve o uuid)
  setor: string;                 // setor do responsável
  procedimento: string;
  data_retirada: string;         // ISO 8601
  data_devolucao: string | null; // null = ainda em uso
}

/** O que o front envia no POST /reservas */
export interface NovaRetirada {
  recurso_id: string;
  responsavel_id: string;
  procedimento: string;
  setor?: string;              // apoio da UI; o back atual ignora
  observacao?: string;
}

/** O que o front envia no POST /recursos-hospitalares */
export interface NovoRecurso {
  nome: string;
  patrimonio: string;
  disponivel: boolean;
}

export type TipoRecurso = 'sala' | 'equipamento';

/**
 * O back não tem coluna "tipo". Descobrimos pelo patrimônio
 * (PAT-SC... / sala...) e, como fallback, pelo nome começar com "Sala".
 */
export function tipoDoRecurso(recurso: Recurso): TipoRecurso {
  const patrimonio = recurso.patrimonio.trim().toUpperCase();

  if (patrimonio.startsWith('PAT-SC') || patrimonio.startsWith('SALA')) {
    return 'sala';
  }

  return /^sala\b/iu.test(recurso.nome.trim()) ? 'sala' : 'equipamento';
}
