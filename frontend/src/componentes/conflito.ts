// ============================================================
// conflito.ts (F-07): bloqueio de conflito dentro da gaveta de retirada
// Referência: design 05 · Bloqueio de conflito
// ============================================================

// ---------- 1. IMPORTS ----------
import * as api from '../api/api.js';
import { ErroApi } from '../api/erros.js';
import { pegar } from '../util/dom.js';
import { avisar } from '../util/aviso.js';
import { avisarMovimentacao } from '../util/eventos.js';
import { data, duracao, hora } from '../util/formatar.js';
import { tipoDoRecurso } from '../tipos.js';
import type { Recurso, Reserva } from '../tipos.js';

// ---------- 2. ELEMENTOS ----------
const elGaveta = pegar<HTMLElement>('#gaveta-retirada');
const subtitulo = pegar<HTMLElement>('#gaveta-retirada-subtitulo');
const botaoConfirmar = pegar<HTMLButtonElement>('#btn-confirmar');

const bloco = pegar<HTMLElement>('#retirada-conflito');
const alerta = pegar<HTMLElement>('#retirada-conflito-alerta');
const titulo = pegar<HTMLElement>('#retirada-conflito-titulo');
const explicacao = pegar<HTMLElement>('#retirada-conflito-explicacao');

const auditoria = pegar<HTMLElement>('#retirada-conflito-auditoria');
const quemTexto = pegar<HTMLElement>('#retirada-conflito-quem-texto');
const movimentacao = pegar<HTMLElement>('#retirada-conflito-movimentacao');
const avatar = pegar<HTMLElement>('#retirada-conflito-avatar');
const responsavel = pegar<HTMLElement>('#retirada-conflito-responsavel');
const setor = pegar<HTMLElement>('#retirada-conflito-setor');
const procedimentoEmUso = pegar<HTMLElement>('#retirada-conflito-procedimento');
const retiradaEm = pegar<HTMLElement>('#retirada-conflito-retirada');
const tempoEmUso = pegar<HTMLElement>('#retirada-conflito-tempo');

const lista = pegar<HTMLElement>('#retirada-conflito-lista');
const vazio = pegar<HTMLElement>('#retirada-conflito-vazio');
const rodapeConflito = pegar<HTMLElement>('#retirada-conflito-rodape');

// Campos já preenchidos na retirada: são reaproveitados ao retirar a alternativa.
const campoResponsavel = pegar<HTMLSelectElement>('#responsavel');
const campoEquipe = pegar<HTMLSelectElement>('#equipe');
const campoProcedimento = pegar<HTMLInputElement>('#procedimento');
const campoObservacao = pegar<HTMLTextAreaElement>('#observacao');

// ---------- 3. ESTADO ----------
let versaoAlternativas = 0;

// ---------- 4. APOIO ----------
function iniciais(nomeCompleto: string): string {
  const semTitulo = nomeCompleto.replace(/^(Dr\.|Dra\.|Enf\.|Enfª)\s+/u, '').trim();
  const partes = semTitulo.split(/\s+/u).filter(Boolean);

  return `${partes[0]?.charAt(0) ?? ''}${partes[1]?.charAt(0) ?? ''}`.toUpperCase();
}

function baseDoNome(nome: string): string {
  return nome.replace(/\s\d+$/u, '').trim();
}

function textoOuTraco(valor: string | null | undefined): string {
  return valor && valor.trim() !== '' ? valor : '—';
}

function reservaDoErro(dados: unknown): Reserva | null {
  if (dados === null || typeof dados !== 'object') {
    return null;
  }

  const candidato = dados as Partial<Reserva>;

  if (
    typeof candidato.id !== 'string' ||
    typeof candidato.responsavel !== 'string' ||
    typeof candidato.data_retirada !== 'string'
  ) {
    return null;
  }

  return {
    id: candidato.id,
    recurso_id: typeof candidato.recurso_id === 'string' ? candidato.recurso_id : '',
    responsavel_id: typeof candidato.responsavel_id === 'string' ? candidato.responsavel_id : '',
    responsavel: candidato.responsavel,
    setor: typeof candidato.setor === 'string' ? candidato.setor : '',
    procedimento: typeof candidato.procedimento === 'string' ? candidato.procedimento : '',
    data_retirada: candidato.data_retirada,
    data_devolucao: typeof candidato.data_devolucao === 'string'
      ? candidato.data_devolucao
      : null,
  };
}

// ---------- 5. AUDITORIA ----------
function preencherAuditoria(reserva: Reserva): void {
  movimentacao.textContent = `Movimentação #${reserva.id.slice(0, 8)}`;

  avatar.textContent = iniciais(reserva.responsavel);
  responsavel.textContent = textoOuTraco(reserva.responsavel);
  setor.textContent = textoOuTraco(reserva.setor);

  procedimentoEmUso.textContent = textoOuTraco(reserva.procedimento);
  retiradaEm.textContent =
    `${data(reserva.data_retirada)} às ${hora(reserva.data_retirada)}`;
  tempoEmUso.textContent = duracao(reserva.data_retirada, null);
}

// ---------- 6. ALTERNATIVAS ----------
function criarAlternativa(recurso: Recurso, devolvidoEm?: string): HTMLElement {
  const artigo = document.createElement('article');
  artigo.className = 'mr-conflito-alt';

  const caixaIcone = document.createElement('span');
  caixaIcone.className = 'mr-conflito-alt-icone';
  caixaIcone.setAttribute('aria-hidden', 'true');

  const icone = document.createElement('i');
  icone.className = tipoDoRecurso(recurso) === 'sala' ? 'bi bi-door-open' : 'bi bi-box-seam';
  caixaIcone.append(icone);

  const texto = document.createElement('div');
  texto.className = 'mr-conflito-alt-texto';

  const linhaNome = document.createElement('p');
  linhaNome.className = 'mr-conflito-alt-nome';

  const nome = document.createElement('span');
  nome.textContent = recurso.nome;

  const badge = document.createElement('span');
  badge.className = 'mr-badge mr-badge-livre mr-badge-dot';
  badge.textContent = 'Disponível';

  linhaNome.append(nome, badge);

  const meta = document.createElement('p');
  meta.className = 'mr-conflito-alt-meta';
  meta.textContent = devolvidoEm
    ? `${recurso.patrimonio} · devolvido às ${hora(devolvidoEm)}`
    : `${recurso.patrimonio} · disponível para retirada`;

  texto.append(linhaNome, meta);

  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'mr-conflito-alt-btn';
  botao.textContent = 'Retirar este';
  botao.addEventListener('click', () => {
    void retirarAlternativa(recurso, botao);
  });

  artigo.append(caixaIcone, texto, botao);
  return artigo;
}

function definirBotoesDesabilitados(desabilitados: boolean): void {
  lista.querySelectorAll<HTMLButtonElement>('.mr-conflito-alt-btn').forEach((botao) => {
    botao.disabled = desabilitados;
  });
}

async function carregarAlternativas(recurso: Recurso): Promise<void> {
  const minhaVersao = ++versaoAlternativas;

  lista.replaceChildren();
  vazio.hidden = true;
  lista.setAttribute('aria-busy', 'true');

  try {
    const [recursos, reservas] = await Promise.all([
      api.listarRecursos(),
      api.listarReservas(),
    ]);

    if (minhaVersao !== versaoAlternativas) {
      return;
    }

    // Última devolução de cada recurso, para a linha de apoio da alternativa.
    const ultimaDevolucao = new Map<string, string>();

    for (const reserva of reservas) {
      if (reserva.data_devolucao === null) {
        continue;
      }

      const atual = ultimaDevolucao.get(reserva.recurso_id);

      if (atual === undefined || new Date(reserva.data_devolucao) > new Date(atual)) {
        ultimaDevolucao.set(reserva.recurso_id, reserva.data_devolucao);
      }
    }

    const baseAlvo = baseDoNome(recurso.nome);

    const alternativas = recursos
      .filter(
        (candidato) =>
          candidato.id !== recurso.id &&
          candidato.disponivel &&
          baseDoNome(candidato.nome) === baseAlvo
      )
      .slice(0, 3);

    if (alternativas.length === 0) {
      vazio.textContent = 'Nenhum recurso parecido está livre agora.';
      vazio.hidden = false;
      return;
    }

    lista.replaceChildren(
      ...alternativas.map((alternativa) =>
        criarAlternativa(alternativa, ultimaDevolucao.get(alternativa.id))
      )
    );
  } catch {
    if (minhaVersao !== versaoAlternativas) {
      return;
    }

    vazio.textContent = 'Não foi possível carregar os recursos disponíveis. Tente de novo.';
    vazio.hidden = false;
  } finally {
    if (minhaVersao === versaoAlternativas) {
      lista.removeAttribute('aria-busy');
    }
  }
}

// ---------- 7. RETIRAR A ALTERNATIVA ----------
async function retirarAlternativa(recurso: Recurso, botao: HTMLButtonElement): Promise<void> {
  if (botao.disabled) {
    return;
  }

  const responsavelId = campoResponsavel.value.trim();

  if (responsavelId === '') {
    avisar('Selecione um responsável válido.', 'erro');
    return;
  }

  definirBotoesDesabilitados(true);
  botao.setAttribute('aria-busy', 'true');
  botao.replaceChildren();

  const spinner = document.createElement('span');
  spinner.className = 'spinner-border spinner-border-sm';
  spinner.setAttribute('aria-hidden', 'true');

  const rotulo = document.createElement('span');
  rotulo.textContent = 'Retirando...';

  botao.append(spinner, rotulo);

  try {
    // Reaproveita responsável, equipe, procedimento e observação digitados.
    const nova = await api.registrarRetirada({
      recurso_id: recurso.id,
      responsavel_id: responsavelId,
      setor: campoEquipe.value,
      procedimento: campoProcedimento.value.trim(),
      observacao: campoObservacao.value.trim(),
    });

    bootstrap.Offcanvas.getOrCreateInstance(elGaveta).hide();

    const verbo = tipoDoRecurso(recurso) === 'sala' ? 'reservada' : 'retirado';
    avisar(`${recurso.nome} ${verbo} às ${hora(nova.data_retirada)}`);

    avisarMovimentacao({ tipo: 'retirada', reserva: nova });
  } catch (erro) {
    if (erro instanceof ErroApi && erro.status === 409) {
      // A alternativa também foi retirada por outra equipe: mostra o novo conflito.
      const ativa = reservaDoErro(erro.dados);

      if (ativa !== null) {
        mostrarConflito(recurso, ativa);
        return;
      }
    }

    const mensagem = erro instanceof ErroApi && erro.status === 0
      ? 'Sem conexão com o servidor. Tente de novo.'
      : erro instanceof Error
        ? erro.message
        : 'Não foi possível concluir a retirada.';

    avisar(mensagem, 'erro');

    definirBotoesDesabilitados(false);
    botao.removeAttribute('aria-busy');
    botao.textContent = 'Retirar este';
  }
}

// ---------- 8. MOSTRAR O CONFLITO ----------
export function mostrarConflito(
  recurso: Recurso,
  reservaAtiva: Reserva | null = null
): void {
  const sala = tipoDoRecurso(recurso) === 'sala';

  // O back real pode mandar um corpo de erro diferente; só usa a auditoria
  // quando os campos mínimos da reserva estão presentes.
  const ativa = reservaAtiva !== null &&
    typeof reservaAtiva.id === 'string' &&
    typeof reservaAtiva.responsavel === 'string' &&
    typeof reservaAtiva.data_retirada === 'string'
    ? reservaAtiva
    : null;

  elGaveta.classList.add('mr-em-conflito');
  bloco.hidden = false;
  rodapeConflito.hidden = false;

  // O cabeçalho passa a identificar o recurso bloqueado, como no design 05.
  subtitulo.textContent = `${recurso.nome} · ${recurso.patrimonio}`;

  titulo.textContent = sala
    ? 'Retirada bloqueada: sala em uso'
    : 'Retirada bloqueada: equipamento em uso';

  explicacao.textContent = sala
    ? 'Outra equipe reservou esta sala e ainda não registrou a liberação. ' +
      'Uma nova retirada só é possível depois do check-in.'
    : 'Outra equipe retirou este equipamento e ainda não registrou a devolução. ' +
      'Uma nova retirada só é possível depois do check-in.';

  if (ativa !== null) {
    preencherAuditoria(ativa);
    quemTexto.textContent = sala ? 'Quem está com a sala' : 'Quem está com o equipamento';
    auditoria.hidden = false;

    // O painel de fundo estava desatualizado: atualiza o card que estava "livre".
    avisarMovimentacao({ tipo: 'retirada', reserva: ativa });
  } else {
    auditoria.hidden = true;
  }

  // Enquanto o recurso está em uso não há confirmação possível.
  botaoConfirmar.disabled = true;

  // Leva o foco (e a rolagem) para o alerta, que é anunciado pelo role="alert".
  alerta.focus();

  void carregarAlternativas(recurso);
}

// ---------- 9. LIMPAR AO FECHAR/REABRIR ----------
export function limparConflito(): void {
  versaoAlternativas += 1;

  elGaveta.classList.remove('mr-em-conflito');
  bloco.hidden = true;
  rodapeConflito.hidden = true;
  auditoria.hidden = true;

  lista.replaceChildren();
  vazio.hidden = true;

  botaoConfirmar.disabled = false;
}
