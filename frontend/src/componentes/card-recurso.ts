import type { Recurso, Reserva } from '../tipos.js';
import { tipoDoRecurso } from '../tipos.js';
import { pegar } from '../util/dom.js';
import { data, duracao, hora } from '../util/formatar.js';
import { abrirRetirada } from './retirada.js';
import { abrirDevolucao } from './devolucao.js';

interface OpcoesLinha {
  classe?: string;
  negrito?: boolean;
}

function mesmoDia(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function textoLivre(iso: string): string {
  if (mesmoDia(new Date(iso), new Date())) {
    return `Livre desde ${hora(iso)}`;
  }

  return `Livre desde ${data(iso)} às ${hora(iso)}`;
}

function textoDevolvido(iso: string): string {
  const devolucao = new Date(iso);
  const hoje = new Date();
  const ontem = new Date(hoje);
  ontem.setDate(hoje.getDate() - 1);

  if (mesmoDia(devolucao, hoje)) {
    return `Devolvido às ${hora(iso)}`;
  }

  if (mesmoDia(devolucao, ontem)) {
    return `Devolvido ontem às ${hora(iso)}`;
  }

  return `Devolvido em ${data(iso)} às ${hora(iso)}`;
}

function adicionarLinha(
  container: HTMLElement,
  icone: string,
  texto: string,
  opcoes: OpcoesLinha = {}
): void {
  const linha = document.createElement('div');
  linha.className = 'mr-info-linha';

  if (opcoes.classe) {
    linha.classList.add(opcoes.classe);
  }

  const iconeEl = document.createElement('i');
  iconeEl.className = `bi bi-${icone}`;
  iconeEl.setAttribute('aria-hidden', 'true');

  const textoEl = document.createElement('span');
  textoEl.textContent = texto;

  if (opcoes.negrito) {
    textoEl.classList.add('mr-info-forte');
  }

  linha.append(iconeEl, textoEl);
  container.append(linha);
}

function montarBotao(
  botao: HTMLButtonElement,
  rotulo: string,
  icone: string,
  primario: boolean
): void {
  botao.replaceChildren();

  botao.className = primario
    ? 'mr-btn-acao mr-btn-primario'
    : 'mr-btn-acao mr-btn-secundario mr-btn-devolucao';

  const iconeEl = document.createElement('i');
  iconeEl.className = `bi bi-${icone}`;
  iconeEl.setAttribute('aria-hidden', 'true');

  const textoEl = document.createElement('span');
  textoEl.textContent = rotulo;

  botao.append(iconeEl, textoEl);
}

export function criarCard(
  recurso: Recurso,
  ativa?: Reserva,
  ultima?: Reserva
): HTMLElement {
  // 1. Clona o template
  const template = pegar<HTMLTemplateElement>('#tpl-card-recurso');
  const card = template.content.cloneNode(true) as DocumentFragment;

  // 2. Identifica os elementos do card
  const nome = pegar<HTMLElement>('[data-nome]', card);
  const patrimonio = pegar<HTMLElement>('[data-patrimonio]', card);
  const tipoEl = pegar<HTMLElement>('[data-tipo]', card);
  const icone = pegar<HTMLElement>('[data-icone]', card);
  const status = pegar<HTMLElement>('[data-status]', card);
  const detalhes = pegar<HTMLElement>('[data-detalhes]', card);
  const botao = pegar<HTMLButtonElement>('[data-acao]', card);

  // 3. Preenche os dados básicos
  const tipo = tipoDoRecurso(recurso);

  nome.textContent = recurso.nome;
  patrimonio.textContent = recurso.patrimonio;
  tipoEl.textContent = tipo === 'sala' ? 'Sala cirúrgica' : 'Equipamento';

  icone.className = tipo === 'sala'
    ? 'bi bi-door-open'
    : 'bi bi-box-seam';

  // 4. Configura o recurso disponível
  if (recurso.disponivel) {
    status.className = 'mr-badge mr-badge-livre mr-badge-dot';
    status.textContent = 'Disponível';

    montarBotao(
      botao,
      tipo === 'sala' ? 'Reservar sala' : 'Retirar',
      'arrow-up-right',
      true
    );

    if (ultima?.data_devolucao) {
      if (tipo === 'sala') {
        adicionarLinha(detalhes, 'check-circle', textoLivre(ultima.data_devolucao), {
          classe: 'mr-info-livre',
        });
        adicionarLinha(
          detalhes,
          'clock-history',
          ultima.setor
            ? `Último uso: ${ultima.setor}`
            : 'Último uso não informado'
        );
      } else {
        adicionarLinha(detalhes, 'check-circle', textoDevolvido(ultima.data_devolucao), {
          classe: 'mr-info-livre',
        });
        adicionarLinha(detalhes, 'clock-history', `Por ${ultima.responsavel}`);
      }
    } else {
      adicionarLinha(detalhes, 'check-circle', 'Disponível para retirada', {
        classe: 'mr-info-livre',
      });
      adicionarLinha(detalhes, 'clock-history', 'Sem movimentações recentes');
    }

    botao.addEventListener('click', () => {
      abrirRetirada(recurso);
    });

  } else {
    // 5. Configura o recurso em uso
    status.className = 'mr-badge mr-badge-uso mr-badge-dot';
    status.textContent = 'Em uso';

    montarBotao(
      botao,
      tipo === 'sala' ? 'Liberar sala' : 'Registrar devolução',
      'arrow-counterclockwise',
      false
    );

    if (ativa) {
      adicionarLinha(
        detalhes,
        'person',
        `${ativa.responsavel} · ${ativa.setor}`,
        { negrito: true }
      );
      adicionarLinha(detalhes, 'clipboard', ativa.procedimento);
      adicionarLinha(
        detalhes,
        'clock',
        `Desde ${hora(ativa.data_retirada)} · há ${duracao(ativa.data_retirada, null)}`,
        { classe: 'mr-info-uso' }
      );

      botao.addEventListener('click', () => {
        abrirDevolucao(recurso, ativa);
      });
    } else {
      adicionarLinha(detalhes, 'clock', 'Sem reserva ativa registrada.');
      botao.disabled = true;
      botao.classList.add('mr-btn-desabilitado');
    }
  }

  // 6. Identifica o card pelo ID do recurso
  const elemento = card.firstElementChild as HTMLElement;
  elemento.dataset.id = String(recurso.id);

  return elemento;
}
