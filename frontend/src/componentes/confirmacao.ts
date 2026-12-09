import './html-confirmacao.js'; // injeta o markup do modal se a página ainda não tiver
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
  mostrarHora?: boolean;     // mostra a hora no sucesso (só a retirada usa)
}

/** Motivo da falha (conflito, dado repetido...), mostrado na animação de erro. */
export interface FalhaConfirmacao {
  titulo: string;            // "Credenciais já cadastradas"
  texto: string;             // explicação curta
}

/** Retorno da ação executada ao confirmar. */
export type ResultadoConfirmacao =
  | { ok: true; hora: string }                 // deu certo: hora do registro
  | { ok: false; falha: FalhaConfirmacao };    // não foi possível

/** Atalho para devolver uma falha da ação. */
export function falha(titulo: string, texto: string): ResultadoConfirmacao {
  return { ok: false, falha: { titulo, texto } };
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
const etapaErro = pegar<HTMLElement>('[data-etapa="erro"]');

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

const tituloErro = pegar<HTMLElement>('#confirmacao-erro-titulo');
const textoErro = pegar<HTMLElement>('#confirmacao-erro-texto');

// ---------- ESTADO ----------
let resumoAtual: ResumoConfirmacao | null = null;
let acaoConfirmar: (() => Promise<ResultadoConfirmacao>) | null = null;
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

// Mostra a etapa de conferência e esconde o sucesso e o erro
function mostrarConfirmacao(): void {
  elModal.classList.remove('mr-confirmacao--ok', 'mr-confirmacao--erro');
  etapaSucesso.hidden = true;
  etapaErro.hidden = true;
  corpoConfirmar.hidden = false;
  rodapeConfirmar.hidden = false;
}

// Mostra o sucesso (visto animado) e esconde a conferência
function mostrarSucesso(
  tituloDoSucesso: string,
  texto: string,
  hora: string,
  comHora: boolean,
): void {
  sucessoMostrado = true;
  corpoConfirmar.hidden = true;
  rodapeConfirmar.hidden = true;
  etapaSucesso.hidden = false;

  tituloSucesso.textContent = tituloDoSucesso;
  horaSucesso.textContent = comHora ? `Às ${hora}` : '';
  horaSucesso.hidden = !comHora;
  textoSucesso.textContent = texto;

  // A classe liga as animações do SVG (e permite repetir na próxima abertura)
  window.requestAnimationFrame(() => elModal.classList.add('mr-confirmacao--ok'));

  tituloSucesso.focus();

  limparFechamentoAutomatico();
  fecharAutomatico = window.setTimeout(() => instancia().hide(), 3600);
}

// Mostra a falha (X animado) quando a ação confirmada no modal não deu certo.
// Depois fecha sozinho, voltando para a tela de origem com os dados preenchidos.
function mostrarFalha(dados: FalhaConfirmacao): void {
  sucessoMostrado = false;
  corpoConfirmar.hidden = true;
  rodapeConfirmar.hidden = true;
  etapaSucesso.hidden = true;
  etapaErro.hidden = false;

  tituloErro.textContent = dados.titulo;
  textoErro.textContent = dados.texto;

  // A classe liga a animação do SVG e permite repetir na próxima abertura
  elModal.classList.remove('mr-confirmacao--erro');
  void elModal.offsetWidth; // força o navegador a reiniciar a animação
  elModal.classList.add('mr-confirmacao--erro');

  tituloErro.focus();

  limparFechamentoAutomatico();
  fecharAutomatico = window.setTimeout(() => instancia().hide(), 3400);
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
  const resultado = await acaoConfirmar();
  prepararBotao(false);

  if (!resultado.ok) {
    // Conflito ou erro: a explicação aparece na própria animação do modal.
    mostrarFalha(resultado.falha);
    return;
  }

  const resumo = resumoAtual;
  if (!resumo) return;

  mostrarSucesso(
    resumo.sucessoTitulo,
    resumo.sucessoTexto,
    resultado.hora,
    resumo.mostrarHora === true,
  );
}

/**
 * Abre o modal de confirmação.
 * `aoConfirmar` executa a ação e devolve `{ ok: true, hora }` no sucesso,
 * ou `falha('Título', 'explicação')` quando não foi possível.
 */
export function confirmarAcao(
  resumo: ResumoConfirmacao,
  aoConfirmar: () => Promise<ResultadoConfirmacao>,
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
  elModal.classList.remove('mr-confirmacao--ok', 'mr-confirmacao--erro');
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

    // Garante ao TypeScript que a lista não está vazia (já checamos acima).
    if (!primeiro || !ultimo) return;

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
