import { USAR_MOCK, API_URL } from './config.js';
import { ErroApi } from './erros.js';
import * as mock from './mock.js';
import type { Recurso, Reserva, NovaRetirada, NovoRecurso } from '../tipos.js';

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
  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new ErroApi(resposta.status, corpo?.erro ?? 'Erro inesperado. Tente de novo.', corpo);
  }
  return corpo as T;
}

export function listarRecursos(): Promise<Recurso[]> {
  return USAR_MOCK ? mock.listarRecursos() : requisitar<Recurso[]>('/api/recursos');
}

export function listarReservas(): Promise<Reserva[]> {
  return USAR_MOCK ? mock.listarReservas() : requisitar<Reserva[]>('/api/reservas');
}

export function registrarRetirada(dados: NovaRetirada): Promise<Reserva> {
  return USAR_MOCK
    ? mock.registrarRetirada(dados)
    : requisitar<Reserva>('/api/reservas/checkout', { method: 'POST', body: JSON.stringify(dados) });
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
