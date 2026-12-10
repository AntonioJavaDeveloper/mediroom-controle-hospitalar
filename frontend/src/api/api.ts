
/* eslint-disable @typescript-eslint/require-await -- modo demonstração:
   as funções mantêm a assinatura assíncrona da API real, mas respondem
   direto do localStorage, sem rede. */
import { ErroApi } from './erros.js';
import type {
  Recurso,
  Reserva,
  NovaRetirada,
  NovoRecurso,
  Responsavel,
  NovoResponsavel,
} from '../tipos.js';

/**
 * MODO DEMONSTRAÇÃO
 * Dados fictícios armazenados no navegador.
 * Não utiliza backend, autenticação real ou PostgreSQL.
 */

const CHAVES = {
  recursos: 'mediroom.demo.recursos',
  responsaveis: 'mediroom.demo.responsaveis',
  reservas: 'mediroom.demo.reservas',
};

const responsaveisIniciais: Responsavel[] = [
  {
    id: 'resp-001',
    nome: 'Mariana Costa',
    credenciais: '12345',
    setor: 'Centro Cirúrgico',
  },
  {
    id: 'resp-002',
    nome: 'Rafael Oliveira',
    credenciais: '67890',
    setor: 'UTI',
  },
  {
    id: 'resp-003',
    nome: 'Juliana Santos',
    credenciais: '54321',
    setor: 'Emergência',
  },
];

const recursosIniciais: Recurso[] = [
  {
    id: 'rec-001',
    nome: 'Desfibrilador portátil',
    patrimonio: 'EQ-DF-001',
    disponivel: false,
  },
  {
    id: 'rec-002',
    nome: 'Ultrassom portátil',
    patrimonio: 'EQ-US-002',
    disponivel: true,
  },
  {
    id: 'rec-003',
    nome: 'Monitor multiparamétrico',
    patrimonio: 'EQ-MP-003',
    disponivel: true,
  },
  {
    id: 'rec-004',
    nome: 'Bomba de infusão',
    patrimonio: 'EQ-BI-004',
    disponivel: true,
  },
  {
    id: 'rec-005',
    nome: 'Eletrocardiógrafo',
    patrimonio: 'EQ-ECG-005',
    disponivel: true,
  },
  {
    id: 'rec-006',
    nome: 'Sala Cirúrgica 01',
    patrimonio: 'PAT-SC-001',
    disponivel: true,
  },
  {
    id: 'rec-007',
    nome: 'Sala Cirúrgica 02',
    patrimonio: 'PAT-SC-002',
    disponivel: true,
  },
];

function lerDados<T>(chave: string, iniciais: T[]): T[] {
  const armazenado = localStorage.getItem(chave);

  if (!armazenado) {
    localStorage.setItem(chave, JSON.stringify(iniciais));
    return [...iniciais];
  }

  try {
    const dados: unknown = JSON.parse(armazenado);

    if (Array.isArray(dados)) {
      return dados as T[];
    }
  } catch {
    // Recupera os dados iniciais se o conteúdo estiver inválido.
  }

  localStorage.setItem(chave, JSON.stringify(iniciais));
  return [...iniciais];
}

function salvarDados<T>(chave: string, dados: T[]): void {
  localStorage.setItem(chave, JSON.stringify(dados));
}

function novoId(): string {
  return `demo-${crypto.randomUUID()}`;
}

function obterRecursos(): Recurso[] {
  return lerDados(CHAVES.recursos, recursosIniciais);
}

function obterResponsaveis(): Responsavel[] {
  return lerDados(CHAVES.responsaveis, responsaveisIniciais);
}

function obterReservas(): Reserva[] {
  const reservaInicial: Reserva[] = [
    {
      id: 'res-001',
      recurso_id: 'rec-001',
      responsavel_id: 'resp-001',
      responsavel: 'Mariana Costa',
      setor: 'Centro Cirúrgico',
      procedimento: 'Procedimento cirúrgico demonstrativo',
      data_retirada: new Date().toISOString(),
      data_devolucao: null,
    },
  ];

  return lerDados(CHAVES.reservas, reservaInicial);
}

export async function listarRecursos(): Promise<Recurso[]> {
  return obterRecursos().map((item) => ({ ...item }));
}

export async function listarResponsaveis(): Promise<Responsavel[]> {
  return obterResponsaveis().map((item) => ({ ...item }));
}

export async function listarReservas(): Promise<Reserva[]> {
  return obterReservas().map((item) => ({ ...item }));
}

export async function buscarResponsavelPorCredenciais(
  credenciais: string
): Promise<Responsavel | null> {
  const responsavel = obterResponsaveis().find(
    (item) => item.credenciais === credenciais.trim()
  );

  return responsavel ? { ...responsavel } : null;
}

export async function registrarRetirada(
  dados: NovaRetirada
): Promise<Reserva> {
  const recursos = obterRecursos();
  const responsaveis = obterResponsaveis();
  const reservas = obterReservas();

  const recurso = recursos.find(
    (item) => item.id === dados.recurso_id
  );

  const responsavel = responsaveis.find(
    (item) => item.id === dados.responsavel_id
  );

  if (!recurso || !responsavel) {
    throw new ErroApi(404, 'Recurso ou responsável não encontrado.');
  }

  if (!recurso.disponivel) {
    throw new ErroApi(409, 'Este recurso não está disponível.');
  }

  recurso.disponivel = false;

  const reserva: Reserva = {
    id: novoId(),
    recurso_id: recurso.id,
    responsavel_id: responsavel.id,
    responsavel: responsavel.nome,
    setor: responsavel.setor,
    procedimento: dados.procedimento,
    data_retirada: new Date().toISOString(),
    data_devolucao: null,
  };

  reservas.push(reserva);

  salvarDados(CHAVES.recursos, recursos);
  salvarDados(CHAVES.reservas, reservas);

  return { ...reserva };
}

export async function registrarDevolucao(
  reservaId: string
): Promise<Reserva> {
  const reservas = obterReservas();
  const recursos = obterRecursos();

  const reserva = reservas.find((item) => item.id === reservaId);

  if (!reserva) {
    throw new ErroApi(404, 'Reserva não encontrada.');
  }

  if (reserva.data_devolucao !== null) {
    throw new ErroApi(409, 'Este recurso já foi devolvido.');
  }

  reserva.data_devolucao = new Date().toISOString();

  const recurso = recursos.find(
    (item) => item.id === reserva.recurso_id
  );

  if (recurso) {
    recurso.disponivel = true;
  }

  salvarDados(CHAVES.recursos, recursos);
  salvarDados(CHAVES.reservas, reservas);

  return { ...reserva };
}

export async function desfazerDevolucao(
  reservaId: string
): Promise<Reserva> {
  const reservas = obterReservas();
  const recursos = obterRecursos();

  const reserva = reservas.find((item) => item.id === reservaId);

  if (!reserva) {
    throw new ErroApi(404, 'Reserva não encontrada.');
  }

  if (reserva.data_devolucao === null) {
    throw new ErroApi(409, 'A reserva ainda está ativa.');
  }

  reserva.data_devolucao = null;

  const recurso = recursos.find(
    (item) => item.id === reserva.recurso_id
  );

  if (recurso) {
    recurso.disponivel = false;
  }

  salvarDados(CHAVES.recursos, recursos);
  salvarDados(CHAVES.reservas, reservas);

  return { ...reserva };
}

export async function cadastrarRecurso(
  dados: NovoRecurso
): Promise<Recurso> {
  const recursos = obterRecursos();

  if (recursos.some((item) => item.patrimonio === dados.patrimonio)) {
    throw new ErroApi(409, 'Patrimônio já cadastrado.');
  }

  const recurso: Recurso = {
    id: novoId(),
    nome: dados.nome,
    patrimonio: dados.patrimonio,
    disponivel: dados.disponivel,
  };

  recursos.push(recurso);
  salvarDados(CHAVES.recursos, recursos);

  return { ...recurso };
}

export async function cadastrarResponsavel(
  dados: NovoResponsavel
): Promise<Responsavel> {
  const responsaveis = obterResponsaveis();

  if (responsaveis.some(
    (item) => item.credenciais === dados.credenciais
  )) {
    throw new ErroApi(409, 'Matrícula já cadastrada.');
  }

  const responsavel: Responsavel = {
    id: novoId(),
    nome: dados.nome,
    credenciais: dados.credenciais,
    setor: dados.setor,
  };

  responsaveis.push(responsavel);
  salvarDados(CHAVES.responsaveis, responsaveis);

  return { ...responsavel };
}
