
import type { Recurso, Reserva } from '../tipos.js';
import { tipoDoRecurso } from '../tipos.js';
import { pegar } from '../util/dom.js';
import { hora, duracao } from '../util/formatar.js';
import { abrirRetirada } from './retirada.js';
import { abrirDevolucao } from './devolucao.js';

export function criarCard(
  recurso: Recurso,
  ativa?: Reserva
): HTMLElement {

  // 1. Clona o template
  const template = pegar<HTMLTemplateElement>('#tpl-card-recurso');
  const card = template.content.cloneNode(true) as DocumentFragment;

  // 2. Identifica os elementos do card
  const nome = pegar<HTMLElement>('[data-nome]', card);
  const patrimonio = pegar<HTMLElement>('[data-patrimonio]', card);
  const icone = pegar<HTMLElement>('[data-icone]', card);
  const status = pegar<HTMLElement>('[data-status]', card);
  const detalhes = pegar<HTMLElement>('[data-detalhes]', card);
  const botao = pegar<HTMLButtonElement>('[data-acao]', card);

  // 3. Preenche os dados básicos
  nome.textContent = recurso.nome;
  patrimonio.textContent = recurso.patrimonio;

  const tipo = tipoDoRecurso(recurso);

  icone.className = tipo === 'sala'
    ? 'bi bi-door-open'
    : 'bi bi-box-seam';

  // 4. Configura o recurso disponível
  if (recurso.disponivel) {
    status.textContent = 'Livre';
    status.className = 'badge text-bg-success';

    botao.textContent = tipo === 'sala'
      ? 'Reservar sala'
      : 'Retirar';

    botao.className = 'btn btn-primary w-100';

    detalhes.textContent = 'Disponível para utilização.';

    botao.addEventListener('click', () => {
      abrirRetirada(recurso);
    });

  } else {
    
    // 5. Configura o recurso em uso
    status.textContent = 'Em uso';
    status.className = 'badge text-bg-warning';

    botao.textContent = tipo === 'sala'
      ? 'Liberar sala'
      : 'Registrar devolução';

    botao.className = 'btn btn-outline-secondary w-100';

    if (ativa) {
      detalhes.textContent =
        `${ativa.responsavel} · ${ativa.procedimento} · ` +
        `Desde ${hora(ativa.data_retirada)} · ` +
        duracao(ativa.data_retirada, null);
    } else {
      detalhes.textContent = 'Informações de utilização indisponíveis.';
      botao.disabled = true;
    }

    botao.addEventListener('click', () => {
      if (ativa) {
        abrirDevolucao(recurso, ativa);
      }
    });
  }

  // 6. Identifica o card pelo ID do recurso
  const elemento = card.firstElementChild as HTMLElement;
  elemento.dataset.id = String(recurso.id);

  return elemento;
}
