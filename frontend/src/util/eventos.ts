import type { Reserva } from '../tipos.js';

const NOME = 'mediroom:movimentacao';

export interface Movimentacao {
  tipo: 'retirada' | 'devolucao';
  reserva: Reserva;
}

/** Quem fez a movimentação chama isto. */
export function avisarMovimentacao(mov: Movimentacao): void {
  document.dispatchEvent(new CustomEvent<Movimentacao>(NOME, { detail: mov }));
}

/** Quem precisa reagir (painel, histórico) chama isto uma vez.
 *  Devolve uma função para cancelar a inscrição quando sair da tela. */
export function aoMovimentar(funcao: (mov: Movimentacao) => void): () => void {
  const ouvinte = (e: Event) => funcao((e as CustomEvent<Movimentacao>).detail);

  document.addEventListener(NOME, ouvinte);

  return () => document.removeEventListener(NOME, ouvinte);
}
