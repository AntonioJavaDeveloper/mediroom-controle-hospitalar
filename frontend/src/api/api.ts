import { USAR_MOCK, API_URL } from './config.js';
import { ErroApi } from './erros.js';
import * as mock from './mock.js';
import type {
  Recurso,
  Reserva,
  NovaRetirada,
  NovoRecurso,
  Responsavel,
  NovoResponsavel,
} from '../tipos.js';

/** As rotas do back podem devolver o erro em `erro`, `message` ou `mensagem`. */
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
  }

  return null;
}

/** Faz a requisição e transforma qualquer falha em ErroApi. */
async function requisitar<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
  let resposta: Response;
  try {
    resposta = await fetch(API_URL + caminho, {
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

interface ReservaDoBackend {
  id: number;
  responsavel: string;
  setor: string;
  procedimento: string;
  dataRetirada: string;
  dataDevolucao: string | null;
}

interface RespostaCheckout {
  reserva: ReservaDoBackend;
}

/** Converte o checkout do back (aninhado e camelCase) para o tipo do front. */
function reservaDoCheckout(resposta: RespostaCheckout, dados: NovaRetirada): Reserva {
  const reserva = resposta.reserva;

  if (!reserva) {
    throw new ErroApi(500, 'O servidor não devolveu a reserva criada.');
  }

  return {
    id: reserva.id,
    recurso_id: dados.recurso_id,
    responsavel_id: dados.responsavel_id,
    responsavel: reserva.responsavel,
    setor: reserva.setor,
    procedimento: reserva.procedimento,
    data_retirada: reserva.dataRetirada,
    data_devolucao: reserva.dataDevolucao ?? null,
  };
}

export function listarRecursos(): Promise<Recurso[]> {
  return USAR_MOCK ? mock.listarRecursos() : requisitar<Recurso[]>('/api/recursos');
}

export function listarReservas(): Promise<Reserva[]> {
  return USAR_MOCK ? mock.listarReservas() : requisitar<Reserva[]>('/api/reservas');
}

export async function registrarRetirada(dados: NovaRetirada): Promise<Reserva> {
  if (USAR_MOCK) {
    return mock.registrarRetirada(dados);
  }

  const resposta = await requisitar<RespostaCheckout>('/api/reservas/checkout', {
    method: 'POST',
    body: JSON.stringify(dados),
  });

  return reservaDoCheckout(resposta, dados);
}

export function registrarDevolucao(reservaId: number): Promise<Reserva> {
  return USAR_MOCK
    ? mock.registrarDevolucao(reservaId)
    : requisitar<Reserva>(`/api/reservas/${reservaId}/checkin`, { method: 'PATCH' });
}

export function cadastrarRecurso(dados: NovoRecurso): Promise<Recurso> {
  return USAR_MOCK
    ? mock.cadastrarRecurso(dados)
    : requisitar<Recurso>('/api/recursos', { method: 'POST', body: JSON.stringify(dados) });
}

export function listarResponsaveis(): Promise<Responsavel[]> {
  return USAR_MOCK
    ? mock.listarResponsaveis()
    : requisitar<Responsavel[]>('/api/responsavel/listar');
}

export function cadastrarResponsavel(dados: NovoResponsavel): Promise<Responsavel> {
  return USAR_MOCK
    ? mock.cadastrarResponsavel(dados)
    : requisitar<Responsavel>('/api/responsavel/criar', {
        method: 'POST',
        body: JSON.stringify(dados),
      });
}
