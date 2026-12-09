import { pegar } from '../util/dom.js';
import { iniciais } from '../util/formatar.js';

/**
 * Modal central que confirma a retirada antes de gravar no servidor.
 * Fica com o foco preso (Tab/Shift+Tab não saem dele) e, ao confirmar,
 * troca para a animação do visto com a hora da retirada.
 */

export interface ResumoRetirada {
  nome: string;          // nome do ativo
  patrimonio: string;    // código do patrimônio
  icone: string;         // classe do Bootstrap Icons conforme o tipo
  responsavel: string;   // nome de quem retira
  registro: string;      // credenciais (CRM, COREN...)
  equipe: string;        // equipe / setor
  procedimento: string;
  observacao: string;    // pode vir vazio
  verbo: string;         // "reservada" (salas) ou "retirado" (equipamentos)
}

// ---------- ELEMENTOS ----------
const elModal = pegar<HTMLElement>('#modal-confirmacao');
const corpoConfirmar = pegar<HTMLElement>('[data-etapa="confirmar"].mr-confirmacao-corpo');
const rodapeConfirmar = pegar<HTMLElement>('[data-etapa="confirmar"].mr-confirmacao-rodape');
const etapaSucesso = pegar<HTMLElement>('[data-etapa="sucesso"]');

const icone = pegar<HTMLElement>('#confirmacao-icone');
const avatar = pegar<HTMLElement>('#confirmacao-avatar');
const responsavelEl = pegar<HTMLElement>('#confirmacao-responsavel');
const registroEl = pegar<HTMLElement>('#confirmacao-registro');
const ativoEl = pegar<HTMLElement>('#confirmacao-ativo');
const equipeEl = pegar<HTMLElement>('#confirmacao-equipe');
const procedimentoEl = pegar<HTMLElement>('#confirmacao-procedimento');
const observacaoLinha = pegar<HTMLElement>('#confirmacao-observacao-linha');
const observacaoEl = pegar<HTMLElement>('#confirmacao-observacao');
const avisoEl = pegar<HTMLElement>('#confirmacao-aviso');

const botaoOk = pegar<HTMLButtonElement>('[data-conf-ok]');
const spinnerOk = pegar<HTMLElement>('[data-conf-spinner]');
const iconeOk = pegar<HTMLElement>('[data-conf-icone]');
const textoOk = pegar<HTMLElement>('[data-conf-texto]');

const tituloSucesso = pegar<HTMLElement>('#confirmacao-sucesso-titulo');
const horaSucesso = pegar<HTMLElement>('#confirmacao-sucesso-hora');
const textoSucesso = pegar<HTMLElement>('#confirmacao-sucesso-texto');

// ---------- ESTADO ----------
let resumoAtual: ResumoRetirada | null = null;
let acaoConfirmar: (() => Promise<string | null>) | null = null;
let acaoVoltar: (() => void) | null = null;
let fecharAutomatico: number | null = null;
let sucessoMostrado = false;

// ---------- APOIO ----------
function instancia(): ReturnType<typeof bootstrap.Modal.getOrCreateInstance> {
  return bootstrap.Modal.getOrCreateInstance(elModal);
}

// Elementos que podem receber foco dentro do modal
function focaveis(): HTMLElement[] {
  const seletor =
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), ' +
    'textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  return [...elModal.querySelectorAll<HTMLElement>(seletor)].filter(
    (el) => el.offsetParent !== null,
  );
}

function focarDentro(): void {
  const [primeiro] = focaveis();
  primeiro?.focus();
}

function modalAberto(): boolean {
  return elModal.classList.contains('show');
}

function prepararBotao(ocupado: boolean): void {
  botaoOk.disabled = ocupado;
  botaoOk.setAttribute('aria-busy', String(ocupado));
  spinnerOk.hidden = !ocupado;
  iconeOk.hidden = ocupado;
  textoOk.textContent = ocupado ? 'Confirmando...' : 'Confirmar retirada';
}

function limparFechamentoAutomatico(): void {
  if (fecharAutomatico !== null) {
    window.clearTimeout(fecharAutomatico);
    fecharAutomatico = null;
  }
}

// Mostra a etapa de conferência e esconde o sucesso
function mostrarConfirmacao(): void {
  elModal.classList.remove('mr-confirmacao--ok');
  etapaSucesso.hidden = true;
  corpoConfirmar.hidden = false;
  rodapeConfirmar.hidden = false;
}

// Mostra o sucesso (visto animado) e esconde a conferência
function mostrarSucesso(resumo: ResumoRetirada, hora: string): void {
  sucessoMostrado = true;
  corpoConfirmar.hidden = true;
  rodapeConfirmar.hidden = true;
  etapaSucesso.hidden = false;

  tituloSucesso.textContent =
    resumo.verbo === 'reservada' ? 'Reserva confirmada' : 'Retirada confirmada';
  horaSucesso.textContent = `Às ${hora}`;
  textoSucesso.textContent = `${resumo.nome} ${resumo.verbo}. Já está registrado no histórico.`;

  // A classe liga as animações do SVG (e permite repetir na próxima abertura)
  window.requestAnimationFrame(() => elModal.classList.add('mr-confirmacao--ok'));

  tituloSucesso.focus();

  limparFechamentoAutomatico();
  fecharAutomatico = window.setTimeout(() => instancia().hide(), 3600);
}

function preencher(resumo: ResumoRetirada): void {
  icone.className = `bi ${resumo.icone}`;
  avatar.textContent = iniciais(resumo.responsavel);
  responsavelEl.textContent = resumo.responsavel;
  registroEl.textContent = resumo.registro;
  ativoEl.textContent = `${resumo.nome} · ${resumo.patrimonio}`;
  equipeEl.textContent = resumo.equipe;
  procedimentoEl.textContent = resumo.procedimento;

  const temObservacao = resumo.observacao.trim() !== '';
  observacaoLinha.hidden = !temObservacao;
  observacaoEl.textContent = resumo.observacao.trim();

  avisoEl.textContent =
    resumo.verbo === 'reservada'
      ? 'A sala fica indisponível até a devolução.'
      : 'O equipamento fica indisponível até a devolução.';
}

// ---------- CONFIRMAR ----------
async function confirmar(): Promise<void> {
  if (!acaoConfirmar || !resumoAtual) return;

  prepararBotao(true);
  const hora = await acaoConfirmar();
  prepararBotao(false);

  // null = deu erro/conflito: a gaveta já explica o motivo, então só fecha.
  if (hora === null) {
    instancia().hide();
    return;
  }

  mostrarSucesso(resumoAtual, hora);
}

/**
 * Abre o modal de confirmação.
 * `aoConfirmar` grava a retirada e devolve a hora (hh:mm) do sucesso,
 * ou null quando não foi possível (conflito, erro de rede...).
 * `aoVoltar` é chamado quando o modal fecha sem sucesso (Voltar/Esc/erro),
 * para a gaveta reabrir com os dados ainda preenchidos.
 */
export function confirmarRetirada(
  resumo: ResumoRetirada,
  aoConfirmar: () => Promise<string | null>,
  aoVoltar?: () => void,
): void {
  resumoAtual = resumo;
  acaoConfirmar = aoConfirmar;
  acaoVoltar = aoVoltar ?? null;
  sucessoMostrado = false;

  preencher(resumo);
  mostrarConfirmacao();
  prepararBotao(false);
  limparFechamentoAutomatico();

  instancia().show();
}

// ---------- EVENTOS ----------

// Ao abrir, o foco vai para o botão de confirmar
elModal.addEventListener('shown.bs.modal', () => {
  if (!etapaSucesso.hidden) {
    tituloSucesso.focus();
    return;
  }
  botaoOk.focus();
});

// Ao fechar, zera tudo para a próxima retirada
elModal.addEventListener('hidden.bs.modal', () => {
  limparFechamentoAutomatico();
  elModal.classList.remove('mr-confirmacao--ok');
  acaoConfirmar = null;
  resumoAtual = null;
  mostrarConfirmacao();

  // Fechou sem concluir? A gaveta volta com o que já estava preenchido.
  const voltar = acaoVoltar;
  const concluiu = sucessoMostrado;
  acaoVoltar = null;
  sucessoMostrado = false;

  if (!concluiu && voltar) voltar();
});

botaoOk.addEventListener('click', () => void confirmar());

elModal.querySelectorAll<HTMLButtonElement>('[data-conf-cancelar], [data-conf-fechar]').forEach(
  (botao) => botao.addEventListener('click', () => instancia().hide()),
);

// Tab e Shift+Tab circulam apenas dentro do modal
document.addEventListener(
  'keydown',
  (evento) => {
    if (evento.key !== 'Tab' || !modalAberto()) return;

    const lista = focaveis();
    if (lista.length === 0) return;

    const primeiro = lista[0];
    const ultimo = lista[lista.length - 1];
    const ativo = document.activeElement;

    const foraDoModal = !elModal.contains(ativo);

    if (evento.shiftKey && (ativo === primeiro || foraDoModal)) {
      evento.preventDefault();
      ultimo.focus();
      return;
    }

    if (!evento.shiftKey && (ativo === ultimo || foraDoModal)) {
      evento.preventDefault();
      primeiro.focus();
    }
  },
  true,
);

// Garante que nenhum foco escape do modal (clique, script ou atalho)
document.addEventListener('focusin', (evento) => {
  if (!modalAberto()) return;
  if (elModal.contains(evento.target as Node)) return;
  focarDentro();
});
