import { pegar } from '../util/dom.js';
import { iniciais } from '../util/formatar.js';

/**
 * Modal central de confirmação, usado em qualquer ação do MediRoom
 * (retirada, cadastro de ativo...).
 *
 * Fica com o foco preso (Tab/Shift+Tab não saem dele) e, ao confirmar,
 * troca para a animação do visto com a hora da operação.
 */

/** Bloco em destaque no topo do modal: a pessoa ou o ativo. */
export interface DestaqueConfirmacao {
  tipo: 'pessoa' | 'ativo';
  titulo: string;   // nome da pessoa ou do ativo
  meta: string;     // credenciais ou patrimônio
  icone?: string;   // classe do Bootstrap Icons (usado no tipo "ativo")
}

/** Cada linha da conferência: "Ativo -> Sala teste 123 · PAT-SC-001". */
export interface LinhaConfirmacao {
  rotulo: string;
  valor: string;
}

export interface ResumoConfirmacao {
  titulo: string;            // "Confirmar retirada?"
  subtitulo: string;
  icone: string;             // ícone do topo do modal
  destaque: DestaqueConfirmacao;
  linhas: LinhaConfirmacao[];
  aviso: string;
  textoConfirmar: string;    // rótulo do botão principal
  sucessoTitulo: string;     // "Retirada confirmada"
  sucessoTexto: string;      // mensagem abaixo da hora
}

/** Callbacks opcionais de saída do modal. */
export interface OpcoesConfirmacao {
  aoVoltar?: () => void;     // fechou sem concluir (Voltar, Esc ou erro)
  aoConcluir?: () => void;   // fechou depois do sucesso
}

// ---------- ELEMENTOS ----------
const elModal = pegar<HTMLElement>('#modal-confirmacao');
const corpoConfirmar = pegar<HTMLElement>('[data-etapa="confirmar"].mr-confirmacao-corpo');
const rodapeConfirmar = pegar<HTMLElement>('[data-etapa="confirmar"].mr-confirmacao-rodape');
const etapaSucesso = pegar<HTMLElement>('[data-etapa="sucesso"]');

const iconeTopo = pegar<HTMLElement>('#confirmacao-icone');
const titulo = pegar<HTMLElement>('#confirmacao-titulo');
const subtitulo = pegar<HTMLElement>('#confirmacao-subtitulo');
const destaque = pegar<HTMLElement>('#confirmacao-destaque');
const destaqueAvatar = pegar<HTMLElement>('#confirmacao-avatar');
const destaqueIcone = pegar<HTMLElement>('#confirmacao-destaque-icone');
const destaqueTitulo = pegar<HTMLElement>('#confirmacao-destaque-titulo');
const destaqueMeta = pegar<HTMLElement>('#confirmacao-destaque-meta');
const listaLinhas = pegar<HTMLElement>('#confirmacao-linhas');
const avisoEl = pegar<HTMLElement>('#confirmacao-aviso');

const botaoOk = pegar<HTMLButtonElement>('[data-conf-ok]');
const spinnerOk = pegar<HTMLElement>('[data-conf-spinner]');
const iconeOk = pegar<HTMLElement>('[data-conf-icone]');
const textoOk = pegar<HTMLElement>('[data-conf-texto]');

const tituloSucesso = pegar<HTMLElement>('#confirmacao-sucesso-titulo');
const horaSucesso = pegar<HTMLElement>('#confirmacao-sucesso-hora');
const textoSucesso = pegar<HTMLElement>('#confirmacao-sucesso-texto');

// ---------- ESTADO ----------
let resumoAtual: ResumoConfirmacao | null = null;
let acaoConfirmar: (() => Promise<string | null>) | null = null;
let acaoVoltar: (() => void) | null = null;
let acaoConcluir: (() => void) | null = null;
let textoBotao = 'Confirmar';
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
  textoOk.textContent = ocupado ? 'Confirmando...' : textoBotao;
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
function mostrarSucesso(tituloDoSucesso: string, texto: string, hora: string): void {
  sucessoMostrado = true;
  corpoConfirmar.hidden = true;
  rodapeConfirmar.hidden = true;
  etapaSucesso.hidden = false;

  tituloSucesso.textContent = tituloDoSucesso;
  horaSucesso.textContent = `Às ${hora}`;
  textoSucesso.textContent = texto;

  // A classe liga as animações do SVG (e permite repetir na próxima abertura)
  window.requestAnimationFrame(() => elModal.classList.add('mr-confirmacao--ok'));

  tituloSucesso.focus();

  limparFechamentoAutomatico();
  fecharAutomatico = window.setTimeout(() => instancia().hide(), 3600);
}

// Monta o bloco em destaque: pessoa (avatar) ou ativo (ícone)
function preencherDestaque(dados: DestaqueConfirmacao): void {
  const ehPessoa = dados.tipo === 'pessoa';

  destaque.classList.toggle('mr-confirmacao-destaque--ativo', !ehPessoa);

  destaqueAvatar.hidden = !ehPessoa;
  destaqueIcone.hidden = ehPessoa;

  if (ehPessoa) {
    destaqueAvatar.textContent = iniciais(dados.titulo);
  } else {
    const icone = destaqueIcone.querySelector<HTMLElement>('i');
    if (icone) icone.className = `bi ${dados.icone ?? 'bi-box-seam'}`;
  }

  destaqueTitulo.textContent = dados.titulo;
  destaqueMeta.textContent = dados.meta;
}

// Monta a lista de conferência linha a linha
function preencherLinhas(linhas: LinhaConfirmacao[]): void {
  const fragmento = document.createDocumentFragment();

  for (const linha of linhas) {
    if (linha.valor.trim() === '') continue;

    const item = document.createElement('div');
    item.className = 'mr-confirmacao-linha';

    const rotulo = document.createElement('dt');
    rotulo.textContent = linha.rotulo;

    const valor = document.createElement('dd');
    valor.textContent = linha.valor;

    item.append(rotulo, valor);
    fragmento.append(item);
  }

  listaLinhas.replaceChildren(fragmento);
}

function preencher(resumo: ResumoConfirmacao): void {
  iconeTopo.className = `bi ${resumo.icone}`;
  titulo.textContent = resumo.titulo;
  subtitulo.textContent = resumo.subtitulo;
  avisoEl.textContent = resumo.aviso;
  preencherDestaque(resumo.destaque);
  preencherLinhas(resumo.linhas);

  textoBotao = resumo.textoConfirmar;
  textoOk.textContent = textoBotao;
}

// ---------- CONFIRMAR ----------
async function confirmar(): Promise<void> {
  if (!acaoConfirmar) return;

  prepararBotao(true);
  const hora = await acaoConfirmar();
  prepararBotao(false);

  if (hora === null) {
    // Deu erro/conflito: a tela de origem já explica o motivo, então só fecha.
    instancia().hide();
    return;
  }

  const resumo = resumoAtual;
  if (!resumo) return;

  mostrarSucesso(resumo.sucessoTitulo, resumo.sucessoTexto, hora);
}

/**
 * Abre o modal de confirmação.
 * `aoConfirmar` executa a ação e devolve a hora (hh:mm) do sucesso,
 * ou null quando não foi possível (erro, conflito...).
 */
export function confirmarAcao(
  resumo: ResumoConfirmacao,
  aoConfirmar: () => Promise<string | null>,
  opcoes: OpcoesConfirmacao = {},
): void {
  resumoAtual = resumo;
  acaoConfirmar = aoConfirmar;
  acaoVoltar = opcoes.aoVoltar ?? null;
  acaoConcluir = opcoes.aoConcluir ?? null;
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

// Ao fechar, zera tudo para a próxima ação
elModal.addEventListener('hidden.bs.modal', () => {
  limparFechamentoAutomatico();
  elModal.classList.remove('mr-confirmacao--ok');
  acaoConfirmar = null;
  resumoAtual = null;
  mostrarConfirmacao();

  const voltar = acaoVoltar;
  const concluir = acaoConcluir;
  const concluiu = sucessoMostrado;

  acaoVoltar = null;
  acaoConcluir = null;
  sucessoMostrado = false;

  if (concluiu) {
    concluir?.();
    return;
  }

  voltar?.();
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
