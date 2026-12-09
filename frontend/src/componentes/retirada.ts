// ============================================================
// retirada.ts (F-22): gaveta de retirada com validação
// ============================================================

// ---------- 1. IMPORTS ----------
import './gaveta-retirada.js';                             // injeta o markup da gaveta (antes de conflito.js)
import * as api from '../api/api.js';                       // funções que falam com a API
import { ErroApi } from '../api/erros.js';                  // erro com status HTTP
import { pegar } from '../util/dom.js';                     // busca um elemento pelo seletor
import { avisar } from '../util/aviso.js';                  // toast de sucesso/erro
import { avisarMovimentacao } from '../util/eventos.js';    // avisa o painel para atualizar
import { data, hora, iniciais } from '../util/formatar.js';   // formatação de data/hora
import { tipoDoRecurso } from '../tipos.js';
import { limparConflito, mostrarConflito } from './conflito.js'; // F-07: bloqueio de conflito
import { confirmarAcao, falha } from './confirmacao.js';   // confirmação em modal central
import type { ResumoConfirmacao, ResultadoConfirmacao } from './confirmacao.js';
import type { Recurso, Reserva, Responsavel } from '../tipos.js';

// ---------- 2. ELEMENTOS DA GAVETA ----------
const elGaveta = pegar<HTMLElement>('#gaveta-retirada');
const form = pegar<HTMLFormElement>('#form-retirada');
const botao = pegar<HTMLButtonElement>('#btn-confirmar');
const subtitulo = pegar<HTMLElement>('#gaveta-retirada-subtitulo');

const responsavel = pegar<HTMLSelectElement>('#responsavel');
const equipe = pegar<HTMLSelectElement>('#equipe');
const procedimento = pegar<HTMLInputElement>('#procedimento');
const observacao = pegar<HTMLTextAreaElement>('#observacao');

const nome = pegar<HTMLElement>('#retirada-nome');
const patrimonio = pegar<HTMLElement>('#retirada-patrimonio');
const icone = pegar<HTMLElement>('#retirada-icone');
const status = pegar<HTMLElement>('#retirada-status');
const avatar = pegar<HTMLElement>('#responsavel-avatar');
const dataHora = pegar<HTMLElement>('#retirada-data-hora');
const horaMobile = pegar<HTMLElement>('#retirada-hora');
const trocar = pegar<HTMLButtonElement>('#retirada-trocar');
const seletorRecurso = pegar<HTMLSelectElement>('#retirada-recurso');
const detalhesRecurso = pegar<HTMLElement>('#retirada-recurso-detalhes');
const blocoRecurso = elGaveta.querySelector<HTMLElement>('.mr-gaveta-recurso');
const rotuloRecurso = pegar<HTMLElement>('#retirada-recurso-rotulo');
const erroRecurso = pegar<HTMLElement>('#retirada-recurso-erro');
const erroRecursoTexto = erroRecurso.querySelector<HTMLElement>('span');

const resumoErro = pegar<HTMLElement>('#retirada-resumo-erro');
const resumoErroTexto = pegar<HTMLElement>('#retirada-resumo-erro-texto');

const spinner = pegar<HTMLElement>('#retirada-spinner');
const iconeConfirmar = pegar<HTMLElement>('#retirada-icone-confirmar');
const textoConfirmar = pegar<HTMLElement>('#retirada-texto-confirmar');

// Campos que a F-22 valida. A observação é opcional.
type Campo = HTMLInputElement | HTMLSelectElement;
const campos: Campo[] = [responsavel, equipe, procedimento];

// A lista começa vazia: os responsáveis reais vêm da API.
let responsaveis: Responsavel[] = [];
let falhaCarregandoResponsaveis = false;
let geracaoResponsaveis = 0;

// Guarda o recurso que está sendo retirado (começa vazio).
let recursoAtual: Recurso | null = null;
let recursosDisponiveis: Recurso[] = [];
let modoSelecao = false;         // gaveta aberta pelo botão "Nova retirada"
let abrirConfirmacao: (() => void) | null = null; // modal a abrir após fechar a gaveta
let enviando = false;
let resumoAtivo = false;
let irParaBusca = false;
let botaoQueAbriu: HTMLElement | null = null;

// ---------- 3. APOIO ----------
function responsavelSelecionado(): Responsavel | undefined {
  return responsaveis.find((pessoa) => String(pessoa.id) === responsavel.value);
}

function atualizarAvatar(): void {
  const pessoa = responsavelSelecionado();
  avatar.textContent = pessoa ? iniciais(pessoa.nome) : '';
}

function montarOpcoes(): void {
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = responsaveis.length === 0
    ? (falhaCarregandoResponsaveis
      ? 'Não foi possível carregar os responsáveis'
      : 'Nenhum responsável cadastrado')
    : 'Selecione o responsável';
  placeholder.disabled = responsaveis.length === 0;
  placeholder.selected = true;

  const opcoes = responsaveis.map((pessoa) => {
    const opcao = document.createElement('option');
    opcao.value = String(pessoa.id);
    opcao.textContent = `${pessoa.nome} · ${pessoa.credenciais}`;
    return opcao;
  });

  responsavel.replaceChildren(placeholder, ...opcoes);
}

// A equipe é montada só com os setores dos responsáveis cadastrados.
function montarOpcoesEquipe(): void {
  const valorAnterior = equipe.value;
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Selecione a equipe';

  const setores = new Set<string>();
  const opcoes = responsaveis.flatMap((pessoa) => {
    const setor = pessoa.setor.trim();

    if (setor === '' || setores.has(setor)) {
      return [];
    }

    setores.add(setor);
    const opcao = document.createElement('option');
    opcao.value = setor;
    opcao.textContent = setor;
    return [opcao];
  });

  equipe.replaceChildren(placeholder, ...opcoes);
  equipe.value = setores.has(valorAnterior) ? valorAnterior : '';
}

// Se o setor do responsável existir nas opções da equipe, já seleciona.
function sincronizarEquipe(): void {
  const pessoa = responsavelSelecionado();

  if (!pessoa) {
    return;
  }

  const opcao = Array.from(equipe.options).find((item) => item.value === pessoa.setor);

  if (opcao) {
    equipe.value = pessoa.setor;
  }
}

async function carregarResponsaveis(): Promise<void> {
  const geracao = ++geracaoResponsaveis;
  let lista: Responsavel[] | null = null;
  let falhou = false;

  try {
    // A lista da API é a fonte da verdade, inclusive quando está vazia.
    lista = await api.listarResponsaveis();
  } catch {
    falhou = true;
  }

  // Uma requisição antiga não pode sobrescrever uma lista mais recente.
  if (geracao !== geracaoResponsaveis) {
    return;
  }

  falhaCarregandoResponsaveis = falhou;

  if (lista !== null) {
    responsaveis = lista;
  }

  // Preserva o que o usuário escolheu enquanto a resposta chegava.
  const valorAnterior = responsavel.value;

  montarOpcoes();
  montarOpcoesEquipe();

  const valorFinal = valorAnterior !== '' &&
    responsaveis.some((pessoa) => String(pessoa.id) === valorAnterior)
    ? valorAnterior
    : '';

  responsavel.value = valorFinal;

  if (equipe.value === '') {
    sincronizarEquipe();
  }

  atualizarAvatar();
  atualizarBotaoConfirmar();
}

function blocoDeErro(campo: Campo): HTMLElement {
  return pegar<HTMLElement>(`#${campo.id}-erro`);
}

function textoDeErro(campo: Campo): string {
  switch (campo.id) {
    case 'responsavel':
      return 'Informe o responsável pela retirada.';
    case 'equipe':
      return 'Escolha a equipe solicitante.';
    case 'procedimento':
      return 'Informe o procedimento. Ele é obrigatório para a rastreabilidade da retirada.';
    default:
      return 'Preencha este campo.';
  }
}

function estaPreenchido(campo: Campo): boolean {
  return campo.value.trim() !== '';
}

/** Foca o primeiro campo obrigatório que ainda está vazio (na ordem visual). */
function focarProximoCampoVazio(): void {
  const proximo = campos.find((campo) => !estaPreenchido(campo)) ?? procedimento;

  proximo.focus();
}

// ---------- 4. MOSTRAR E LIMPAR ERRO ----------
function mostrarErro(campo: Campo, texto: string): void {
  const bloco = blocoDeErro(campo);
  const mensagem = bloco.querySelector<HTMLElement>('span');

  campo.classList.add('is-invalid');              // borda de erro do Bootstrap
  campo.setAttribute('aria-invalid', 'true');     // leitor de tela avisa que há erro
  campo.closest('.mr-gaveta-entrada')?.classList.add('is-invalid');

  if (mensagem) {
    mensagem.textContent = texto;
  }

  bloco.hidden = false;
}

function limparErro(campo: Campo): void {
  const bloco = blocoDeErro(campo);
  const mensagem = bloco.querySelector<HTMLElement>('span');

  campo.classList.remove('is-invalid');
  campo.removeAttribute('aria-invalid');
  campo.closest('.mr-gaveta-entrada')?.classList.remove('is-invalid');

  if (mensagem) {
    mensagem.textContent = '';
  }

  bloco.hidden = true;
}

function contarErros(): number {
  return campos.reduce(
    (total, campo) => total + (campo.classList.contains('is-invalid') ? 1 : 0),
    0
  );
}

function atualizarResumo(): void {
  const total = contarErros();

  if (!resumoAtivo || total === 0) {
    resumoErro.hidden = true;
    return;
  }

  resumoErroTexto.textContent = total === 1
    ? 'Falta 1 informação obrigatória para registrar a retirada.'
    : `Faltam ${total} informações obrigatórias para registrar a retirada.`;

  resumoErro.hidden = false;
}

function limparResumo(): void {
  resumoAtivo = false;
  resumoErro.hidden = true;
  resumoErroTexto.textContent = '';
}

function mostrarErroRecurso(): void {
  if (erroRecursoTexto) {
    erroRecursoTexto.textContent = 'Selecione o ativo que será retirado.';
  }

  seletorRecurso.classList.add('is-invalid');
  seletorRecurso.setAttribute('aria-invalid', 'true');
  erroRecurso.hidden = false;
}

function limparErroRecurso(): void {
  if (erroRecursoTexto) {
    erroRecursoTexto.textContent = '';
  }

  seletorRecurso.classList.remove('is-invalid');
  seletorRecurso.removeAttribute('aria-invalid');
  erroRecurso.hidden = true;
}

function limparTodosOsErros(): void {
  campos.forEach(limparErro);
  limparErroRecurso();
  limparResumo();
}

// ---------- 5. VALIDAÇÃO ----------
function validarCampo(campo: Campo): boolean {
  if (estaPreenchido(campo)) {
    limparErro(campo);
    return true;
  }

  mostrarErro(campo, textoDeErro(campo));
  return false;
}

function validarFormulario(): boolean {
  if (recursoAtual === null) {
    mostrarErroRecurso();
    seletorRecurso.focus();
    return false;
  }

  limparErroRecurso();

  let primeiroComErro: Campo | null = null;

  for (const campo of campos) {
    const valido = validarCampo(campo);

    if (!valido && primeiroComErro === null) {
      primeiroComErro = campo;
    }
  }

  resumoAtivo = true;
  atualizarResumo();

  if (primeiroComErro !== null) {
    // O foco vai para o primeiro campo com erro (ajuda quem usa teclado).
    primeiroComErro.focus();
    primeiroComErro.scrollIntoView({ block: 'nearest' });
    return false;
  }

  return true;
}

function preencherDataHora(): void {
  const agora = new Date().toISOString();

  dataHora.textContent = `${data(agora)}, ${hora(agora)}`;
  horaMobile.textContent = hora(agora);
}

// ---------- 6. ABRIR A GAVETA ----------
function definirSemRecurso(ativo: boolean): void {
  blocoRecurso?.classList.toggle('mr-sem-recurso', ativo);
  rotuloRecurso.hidden = !ativo;
}

function atualizarResumoDoRecurso(recurso: Recurso): void {
  const tipo = tipoDoRecurso(recurso);

  subtitulo.textContent = tipo === 'sala'
    ? 'A sala ficará indisponível até a devolução.'
    : 'O equipamento ficará indisponível até a devolução.';

  nome.textContent = recurso.nome;
  patrimonio.textContent = recurso.patrimonio;
  icone.className = tipo === 'sala' ? 'bi bi-door-open' : 'bi bi-box-seam';

  status.className = 'mr-badge mr-badge-livre mr-badge-dot';
  status.textContent = 'Disponível';
}

function preencherOpcoesDeRecurso(): void {
  const disponiveis = recursosDisponiveis
    .filter((recurso) => recurso.disponivel)
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

  const vazia = document.createElement('option');
  vazia.value = '';
  vazia.textContent = disponiveis.length > 0
    ? 'Selecione um ativo disponível'
    : 'Nenhum ativo disponível no momento';
  vazia.disabled = disponiveis.length === 0;
  vazia.selected = true;

  const opcoes = disponiveis.map((recurso) => {
    const opcao = document.createElement('option');
    opcao.value = recurso.id;
    opcao.textContent = `${recurso.nome} · ${recurso.patrimonio}`;
    return opcao;
  });

  seletorRecurso.replaceChildren(vazia, ...opcoes);
}

async function carregarRecursosParaSelecao(): Promise<void> {
  try {
    recursosDisponiveis = await api.listarRecursos();
  } catch {
    recursosDisponiveis = [];
  }

  if (modoSelecao) {
    preencherOpcoesDeRecurso();
  }
}

export function abrirRetirada(recurso: Recurso): void {
  if (!recurso.disponivel) {
    avisar(`${recurso.nome} não está disponível para retirada.`, 'erro');
    return;
  }

  modoSelecao = false;
  recursoAtual = recurso;
  irParaBusca = false;
  definirSemRecurso(false);

  // O Bootstrap só devolve o foco sozinho quando a gaveta é aberta pelo
  // data-bs-toggle. Como o card chama abrirRetirada(), guardamos o botão aqui.
  botaoQueAbriu = document.activeElement instanceof HTMLElement
    ? document.activeElement
    : null;

  form.reset();                  // limpa o que sobrou da vez anterior
  limparConflito();              // a gaveta pode ter ficado no estado de conflito
  limparTodosOsErros();

  seletorRecurso.hidden = true;
  detalhesRecurso.hidden = false;
  trocar.hidden = false;

  atualizarResumoDoRecurso(recurso);

  responsavel.value = '';
  atualizarAvatar();

  preencherDataHora();
  atualizarBotaoConfirmar();

  // O Bootstrap cuida de Esc, do foco dentro da gaveta, do fundo escuro
  // e de devolver o foco ao botão que abriu.
  bootstrap.Offcanvas.getOrCreateInstance(elGaveta).show();

  // A gaveta pode ser aberta de um card depois de um cadastro feito nesta
  // sessão. Recarrega para o novo responsável aparecer também por este caminho.
  void carregarResponsaveis();
}

/** Abre a mesma gaveta de retirada, mas sem ativo selecionado. */
export function abrirNovaRetirada(): void {
  modoSelecao = true;
  recursoAtual = null;
  irParaBusca = false;

  botaoQueAbriu = document.activeElement instanceof HTMLElement
    ? document.activeElement
    : null;

  form.reset();
  limparConflito();
  limparTodosOsErros();

  subtitulo.textContent = 'Escolha o ativo que será retirado.';

  definirSemRecurso(true);
  detalhesRecurso.hidden = true;
  trocar.hidden = true;
  seletorRecurso.hidden = false;

  const carregando = document.createElement('option');
  carregando.value = '';
  carregando.textContent = 'Carregando ativos...';
  carregando.disabled = true;
  carregando.selected = true;
  seletorRecurso.replaceChildren(carregando);

  responsavel.value = '';
  atualizarAvatar();

  preencherDataHora();
  atualizarBotaoConfirmar();

  bootstrap.Offcanvas.getOrCreateInstance(elGaveta).show();
  seletorRecurso.focus();

  // Recarrega as listas: a gaveta pode ser aberta de uma tela onde
  // ativos ou responsáveis acabaram de ser cadastrados.
  void carregarRecursosParaSelecao();
  void carregarResponsaveis();
}

// ---------- 7. VALIDAR AO SAIR DO CAMPO ----------
for (const campo of campos) {
  campo.addEventListener('blur', () => {
    if (estaPreenchido(campo)) {
      limparErro(campo);
    } else {
      mostrarErro(campo, textoDeErro(campo));
    }

    atualizarResumo();
  });

  // Assim que o usuário corrige, o erro some.
  const eventoDeCorrecao = campo instanceof HTMLSelectElement ? 'change' : 'input';

  campo.addEventListener(eventoDeCorrecao, () => {
    if (estaPreenchido(campo)) {
      limparErro(campo);
      atualizarResumo();
    }

    atualizarBotaoConfirmar();
  });
}

responsavel.addEventListener('change', () => {
  atualizarAvatar();
  sincronizarEquipe();
  atualizarBotaoConfirmar();
});

seletorRecurso.addEventListener('change', () => {
  const recurso = recursosDisponiveis.find((item) => item.id === seletorRecurso.value) ?? null;

  recursoAtual = recurso;

  if (recurso === null) {
    definirSemRecurso(true);
    detalhesRecurso.hidden = true;
    trocar.hidden = true;
    atualizarBotaoConfirmar();
    return;
  }

  atualizarResumoDoRecurso(recurso);
  definirSemRecurso(false);
  seletorRecurso.hidden = true;
  detalhesRecurso.hidden = false;
  trocar.hidden = false;
  limparErroRecurso();
  atualizarBotaoConfirmar();
  focarProximoCampoVazio();
});

// ---------- 8. ENVIO ----------
function atualizarBotaoConfirmar(): void {
  const emConflito = elGaveta.classList.contains('mr-em-conflito');

  botao.disabled = enviando || emConflito;
}

function prepararEnvio(ocupado: boolean): void {
  enviando = ocupado;

  // No conflito o recurso está em uso: o botão continua desabilitado mesmo
  // depois que a requisição termina (o conflito tem o seu próprio rodapé).
  atualizarBotaoConfirmar();
  botao.setAttribute('aria-busy', String(ocupado));

  spinner.hidden = !ocupado;
  iconeConfirmar.hidden = ocupado;
  textoConfirmar.textContent = ocupado ? 'Registrando...' : 'Confirmar retirada';
}

function fecharGaveta(): void {
  bootstrap.Offcanvas.getOrCreateInstance(elGaveta).hide();
}

// Reabre a gaveta com os dados preenchidos (usado quando o modal é cancelado
// ou quando a retirada falha e o usuário precisa corrigir algo).
function reabrirGaveta(): void {
  bootstrap.Offcanvas.getOrCreateInstance(elGaveta).show();
}

function reservaDoErro(dados: unknown): Reserva | null {
  return dados !== null && typeof dados === 'object' ? (dados as Reserva) : null;
}

async function registrarRetirada(recurso: Recurso): Promise<ResultadoConfirmacao> {
  const selecionado = responsavelSelecionado();

  if (!selecionado) {
    return falha('Responsável não selecionado', 'Escolha quem está retirando o ativo.');
  }

  prepararEnvio(true);

  try {
    const reserva = await api.registrarRetirada({
      recurso_id: recurso.id,
      responsavel_id: selecionado.id,
      setor: equipe.value,
      procedimento: procedimento.value.trim(),
      observacao: observacao.value.trim(),
    });

    // Sucesso: fecha a gaveta e avisa o painel. A confirmação visual
    // (visto + hora) fica no modal de confirmação.
    fecharGaveta();
    avisarMovimentacao({ tipo: 'retirada', reserva });

    return { ok: true, hora: hora(reserva.data_retirada) };
  } catch (erro) {
    if (erro instanceof ErroApi && erro.status === 409) {
      // F-07: outra equipe chegou primeiro. A animação de falha aparece no modal
      // e, ao voltar, a gaveta reabre com o bloqueio de conflito completo.
      const ativa = reservaDoErro(erro.dados);
      mostrarConflito(recurso, ativa);

      return falha(
        'Ativo em uso',
        ativa !== null
          ? `${recurso.nome} está com ${ativa.responsavel} desde ${hora(ativa.data_retirada)}.`
          : `${recurso.nome} foi retirado por outra equipe e ainda não voltou.`,
      );
    }

    // Outros erros: mantém o que o usuário digitou para tentar de novo.
    const mensagem = erro instanceof Error
      ? erro.message
      : 'Não foi possível registrar a retirada.';

    return falha('Não foi possível registrar', mensagem);
  } finally {
    prepararEnvio(false);
  }
}

// Monta o resumo mostrado no modal de confirmação
function montarResumo(recurso: Recurso): ResumoConfirmacao {
  const selecionado = responsavelSelecionado();
  const sala = tipoDoRecurso(recurso) === 'sala';
  const verbo = sala ? 'reservada' : 'retirado';

  return {
    titulo: 'Confirmar retirada?',
    subtitulo: 'Confira os dados de quem está retirando o ativo.',
    icone: 'bi-arrow-up-right',
    destaque: {
      tipo: 'pessoa',
      titulo: selecionado?.nome ?? '',
      meta: selecionado?.credenciais ?? '',
    },
    linhas: [
      { rotulo: 'Ativo', valor: `${recurso.nome} · ${recurso.patrimonio}` },
      { rotulo: 'Equipe / setor', valor: equipe.value },
      { rotulo: 'Procedimento', valor: procedimento.value.trim() },
      { rotulo: 'Observação', valor: observacao.value.trim() },
    ],
    aviso: sala
      ? 'A sala fica indisponível até a devolução.'
      : 'O equipamento fica indisponível até a devolução.',
    textoConfirmar: 'Confirmar retirada',
    sucessoTitulo: sala ? 'Reserva confirmada' : 'Retirada confirmada',
    sucessoTexto: `${recurso.nome} ${verbo}. Já está registrado no histórico.`,
    mostrarHora: true,
  };
}

form.addEventListener('submit', (evento) => {
  evento.preventDefault();               // não deixa a página recarregar

  if (botao.disabled) {
    return;
  }

  if (!validarFormulario() || recursoAtual === null) {
    return;                              // faltou campo: os erros já aparecem na tela
  }

  const recurso = recursoAtual;

  // Fecha a gaveta e só então abre o modal de confirmação (evita que as duas
  // armadilhas de foco do Bootstrap — gaveta e modal — briguem entre si).
  fecharGaveta();
  abrirConfirmacao = () => {
    confirmarAcao(montarResumo(recurso), () => registrarRetirada(recurso), {
      aoVoltar: reabrirGaveta,
    });
  };
});

// ---------- 9. TROCAR DE RECURSO ----------
trocar.addEventListener('click', () => {
  // Na abertura pelo botão "Nova retirada", "Trocar" volta ao seletor.
  if (modoSelecao) {
    recursoAtual = null;
    seletorRecurso.value = '';
    seletorRecurso.hidden = false;
    detalhesRecurso.hidden = true;
    trocar.hidden = true;
    definirSemRecurso(true);
    limparConflito();
    limparTodosOsErros();
    atualizarBotaoConfirmar();
    subtitulo.textContent = 'Escolha o ativo que será retirado.';
    seletorRecurso.focus();
    return;
  }

  // Vindo de um card, "Trocar" fecha a gaveta e leva o foco para a busca.
  irParaBusca = true;
  fecharGaveta();
});

elGaveta.addEventListener('hidden.bs.offcanvas', () => {
  modoSelecao = false;
  limparConflito();

  // A gaveta fechou porque a retirada vai ser confirmada no modal central.
  if (abrirConfirmacao) {
    const abrir = abrirConfirmacao;
    abrirConfirmacao = null;
    abrir();
    return;
  }

  if (irParaBusca) {
    irParaBusca = false;
    document.querySelector<HTMLInputElement>('#busca-principal')?.focus();
    botaoQueAbriu = null;
    return;
  }

  // Esc, Cancelar ou clique no fundo: volta para o botão que abriu.
  if (botaoQueAbriu?.isConnected) {
    botaoQueAbriu.focus();
  }

  botaoQueAbriu = null;
});

// Botão "Nova retirada" da barra superior: abre a gaveta sem ativo escolhido.
document.addEventListener('click', (evento) => {
  const alvo = evento.target;

  if (alvo instanceof Element && alvo.closest('#btn-nova-retirada')) {
    abrirNovaRetirada();
  }
});

// Monta as opções iniciais e atualiza com a lista da API em seguida.
montarOpcoes();
montarOpcoesEquipe();
atualizarAvatar();
void carregarResponsaveis();
