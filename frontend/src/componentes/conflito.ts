// ============================================================
// conflito.ts — ponto de integração da F-07 com a F-22
// ============================================================
//
// A F-22 chama mostrarConflito() quando a API responde 409 (outra equipe
// retirou o recurso antes). O layout completo do bloqueio está na F-07
// (design/05 · Bloqueio de conflito.png). Enquanto a F-07 não chega, esta
// versão mínima evita que o conflito passe em silêncio e mantém a F-22
// funcionando de ponta a ponta.
//
// Ao implementar a F-07, troque o corpo desta função pelo offcanvas de
// conflito (alerta vinho + registro de auditoria + alternativas) e mantenha
// a assinatura para não quebrar a F-22.

import type { Recurso, Reserva } from '../tipos.js';
import { avisar } from '../util/aviso.js';
import { hora } from '../util/formatar.js';

export function mostrarConflito(
  recurso: Recurso,
  reservaAtiva: Reserva | null = null
): void {
  if (reservaAtiva === null) {
    avisar(
      `${recurso.nome} acabou de ser retirado por outra equipe. Atualize o painel.`,
      'erro'
    );
    return;
  }

  avisar(
    `${recurso.nome} está em uso por ${reservaAtiva.responsavel} ` +
      `(${reservaAtiva.setor}) desde ${hora(reservaAtiva.data_retirada)}. ` +
      'Aguarde a devolução.',
    'erro'
  );
}
