import { API_URL } from './config.js';
import { ErroApi } from './erros.js';
import type {
  Recurso,
  Reserva,
  NovaRetirada,
  NovoRecurso,
  Responsavel,
  NovoResponsavel,
} from '../tipos.js';

// O backend devolve representações HATEOAS: item = { data }, coleção = { data, _meta }.
interface ItemRecurso<T> {
  data: T;
}

interface ColecaoRecursos<T> {
  data: T[];
  _meta?: {
    paginacao?: {
      totalItens?: number;
    };
  };
}

// Formato bruto (camelCase + uuid) devolvido pelo backend.
interface RecursoBackend {
  uuid: string;
  nome: string;
  patrimonio: string;
  disponivel: boolean;
}

interface ResponsavelBackend {
  uuid: string;
  nome: string;
  credenciais: string;
  setor: string;
}

interface ReservaBackend {
  uuid: string;
  recursoUuid: string;
  responsavelUuid: string;
  procedimento: string;
  dataRetirada: string;
  dataDevolucao: string | null;
}

const LIMITE_PAGINA = 100;

/** O back devolve o erro em `erro` (texto ou objeto), `message` ou `mensagem`. */
function mensagemDoCorpo(corpo: unknown): string | null {
  if (typeof corpo !== 'object' || corpo === null) {
    return null;
  }

  const registro = corpo as Record<string, unknown>;

  for (const chave of ['erro', 'message', 'mensagem'] as const) {
    const valor = registro[chave];

    if (typeof valor === 'string' && valor.trim() !== '') {
      return valor;
    }

    if (typeof valor === 'object' && valor !== null) {
      const interno = valor as Record<string, unknown>;
      const mensagem = interno.mensagem ?? interno.message;

      if (typeof mensagem === 'string' && mensagem.trim() !== '') {
        return mensagem;
      }
    }
  }

  return null;
}

/** Faz a requisição e transforma qualquer falha em ErroApi. */
async function requisitar<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
  let resposta: Response;

  try {
    resposta = await fetch(API_URL + caminho, {
      // Dados operacionais mudam a toda hora; não reaproveite resposta antiga.
      cache: 'no-store',
      ...opcoes,
      headers: { 'Content-Type': 'application/json', ...opcoes.headers },
    });
  } catch {
    throw new ErroApi(0, 'Sem conexão com o servidor.');
  }

  const corpo: unknown = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    throw new ErroApi(
      resposta.status,
      mensagemDoCorpo(corpo) ?? 'Erro inesperado. Tente de novo.',
      corpo
    );
  }

  return corpo as T;
}

/** Percorre todas as páginas da coleção (o back limita a 100 itens por página). */
async function listarTudo<T>(caminho: string): Promise<T[]> {
  const itens: T[] = [];
  let pagina = 1;

  for (;;) {
    const resposta = await requisitar<ColecaoRecursos<T>>(
      `${caminho}?pagina=${pagina}&limite=${LIMITE_PAGINA}`
    );

    const dados = Array.isArray(resposta.data) ? resposta.data : [];
    itens.push(...dados);

    const totalItens = resposta._meta?.paginacao?.totalItens;
    const totalPaginas =
      typeof totalItens === 'number' ? Math.ceil(totalItens / LIMITE_PAGINA) : 1;

    if (dados.length === 0 || pagina >= totalPaginas) {
      break;
    }

    pagina += 1;
  }

  return itens;
}

function recursoDoBackend(recurso: RecursoBackend): Recurso {
  return {
    id: recurso.uuid,
    nome: recurso.nome,
    patrimonio: recurso.patrimonio,
    disponivel: recurso.disponivel,
  };
}

function responsavelDoBackend(responsavel: ResponsavelBackend): Responsavel {
  return {
    id: responsavel.uuid,
    nome: responsavel.nome,
    credenciais: responsavel.credenciais,
    setor: responsavel.setor,
  };
}

/** O back só devolve o uuid do responsável; o nome/setor vêm da lista de responsáveis. */
function reservaDoBackend(
  reserva: ReservaBackend,
  responsaveis: Map<string, Responsavel>
): Reserva {
  const responsavel = responsaveis.get(reserva.responsavelUuid);

  return {
    id: reserva.uuid,
    recurso_id: reserva.recursoUuid,
    responsavel_id: reserva.responsavelUuid,
    responsavel: responsavel?.nome ?? 'Responsável não encontrado',
    setor: responsavel?.setor ?? '',
    procedimento: reserva.procedimento,
    data_retirada: reserva.dataRetirada,
    data_devolucao: reserva.dataDevolucao ?? null,
  };
}

async function buscarResponsavel(uuid: string): Promise<Responsavel | null> {
  try {
    const resposta = await requisitar<ItemRecurso<ResponsavelBackend>>(
      `/responsaveis/${encodeURIComponent(uuid)}`
    );

    return resposta.data ? responsavelDoBackend(resposta.data) : null;
  } catch {
    return null;
  }
}

async function buscarReservaAtiva(recursoId: string): Promise<Reserva | null> {
  try {
    const reservas = await listarReservas();

    return (
      reservas.find(
        (reserva) => reserva.recurso_id === recursoId && reserva.data_devolucao === null
      ) ?? null
    );
  } catch {
    return null;
  }
}

export async function listarRecursos(): Promise<Recurso[]> {
  const lista = await listarTudo<RecursoBackend>('/recursos-hospitalares');

  return lista.map(recursoDoBackend);
}

export async function listarReservas(): Promise<Reserva[]> {
  const [reservas, responsaveis] = await Promise.all([
    listarTudo<ReservaBackend>('/reservas'),
    listarResponsaveis(),
  ]);

  const mapa = new Map<string, Responsavel>(
    responsaveis.map((responsavel): [string, Responsavel] => [responsavel.id, responsavel])
  );

  return reservas.map((reserva) => reservaDoBackend(reserva, mapa));
}

export async function registrarRetirada(dados: NovaRetirada): Promise<Reserva> {
  const corpo = {
    recursoUuid: dados.recurso_id,
    responsavelUuid: dados.responsavel_id,
    procedimento: dados.procedimento,
  };

  let resposta: ItemRecurso<ReservaBackend>;

  try {
    resposta = await requisitar<ItemRecurso<ReservaBackend>>('/reservas', {
      method: 'POST',
      body: JSON.stringify(corpo),
    });
  } catch (erro) {
    // O 409 do back não traz a reserva ativa; buscamos para a tela de conflito (F-07).
    if (erro instanceof ErroApi && erro.status === 409) {
      const ativa = await buscarReservaAtiva(dados.recurso_id);

      if (ativa !== null) {
        erro.dados = ativa;
      }
    }

    throw erro;
  }

  const reserva = resposta.data;

  if (!reserva) {
    throw new ErroApi(500, 'O servidor não devolveu a reserva criada.');
  }

  const mapa = new Map<string, Responsavel>();
  const responsavel = await buscarResponsavel(reserva.responsavelUuid);

  if (responsavel !== null) {
    mapa.set(responsavel.id, responsavel);
  }

  return reservaDoBackend(reserva, mapa);
}

async function reservaComResponsavel(reserva: ReservaBackend): Promise<Reserva> {
  const mapa = new Map<string, Responsavel>();
  const responsavel = await buscarResponsavel(reserva.responsavelUuid);

  if (responsavel !== null) {
    mapa.set(responsavel.id, responsavel);
  }

  return reservaDoBackend(reserva, mapa);
}

export async function registrarDevolucao(reservaId: string): Promise<Reserva> {
  const resposta = await requisitar<ItemRecurso<ReservaBackend>>(
    `/reservas/${encodeURIComponent(reservaId)}/devolucao`,
    { method: 'PATCH' }
  );

  const reserva = resposta.data;

  if (!reserva) {
    throw new ErroApi(500, 'O servidor não devolveu a reserva devolvida.');
  }

  return reservaComResponsavel(reserva);
}

export async function desfazerDevolucao(reservaId: string): Promise<Reserva> {
  const resposta = await requisitar<ItemRecurso<ReservaBackend>>(
    `/reservas/${encodeURIComponent(reservaId)}/devolucao`,
    { method: 'DELETE' }
  );

  const reserva = resposta.data;

  if (!reserva) {
    throw new ErroApi(500, 'O servidor não devolveu a reserva reaberta.');
  }

  return reservaComResponsavel(reserva);
}

export async function cadastrarRecurso(dados: NovoRecurso): Promise<Recurso> {
  const resposta = await requisitar<ItemRecurso<RecursoBackend>>('/recursos-hospitalares', {
    method: 'POST',
    body: JSON.stringify(dados),
  });

  if (!resposta.data) {
    throw new ErroApi(500, 'O servidor não devolveu o recurso criado.');
  }

  return recursoDoBackend(resposta.data);
}

export async function listarResponsaveis(): Promise<Responsavel[]> {
  const lista = await listarTudo<ResponsavelBackend>('/responsaveis');

  return lista.map(responsavelDoBackend);
}

export async function cadastrarResponsavel(dados: NovoResponsavel): Promise<Responsavel> {
  const resposta = await requisitar<ItemRecurso<ResponsavelBackend>>('/responsaveis', {
    method: 'POST',
    body: JSON.stringify(dados),
  });

  if (!resposta.data) {
    throw new ErroApi(500, 'O servidor não devolveu o responsável criado.');
  }

  return responsavelDoBackend(resposta.data);
}

/**
 * Procura no back-end um responsável com essas credenciais.
 * Devolve `null` quando ninguém usa (404), para o cadastro seguir normalmente.
 */
export async function buscarResponsavelPorCredenciais(
  credenciais: string
): Promise<Responsavel | null> {
  try {
    const resposta = await requisitar<ItemRecurso<ResponsavelBackend>>(
      `/responsaveis/credenciais?credenciais=${encodeURIComponent(credenciais)}`
    );

    return resposta.data ? responsavelDoBackend(resposta.data) : null;
  } catch (erro) {
    if (erro instanceof ErroApi && erro.status === 404) {
      return null; // credenciais livres
    }

    throw erro; // erro de verdade (rede, servidor...)
  }
}
