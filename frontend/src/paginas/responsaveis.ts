// ============================================================
// responsaveis.ts — tela de Responsáveis (montada dentro de #conteudo)
//
// Esta tela inicia (e o desmontar() precisa parar):
//   - requisição da lista de responsáveis . controlada por "geracao"
//   - listeners do formulário e da busca .. ficam nos elementos, que são
//     removidos do DOM pelo roteador (não precisam de removeEventListener)
//   - setTimeout do "reset" do formulário .. timerReset
// ============================================================

// ============================================================
// responsaveis.ts: cadastro e consulta de responsáveis
// Contrato: GET/POST /api/responsavel (nome, credenciais, setor)
// ============================================================

import { buscarResponsavelPorCredenciais, cadastrarResponsavel, listarResponsaveis } from '../api/api.js';
import { ErroApi } from '../api/erros.js';
import '../componentes/retirada.js'; // liga o botão "Nova retirada" da barra superior
import { confirmarAcao, falha } from '../componentes/confirmacao.js';
import type { ResumoConfirmacao, ResultadoConfirmacao } from '../componentes/confirmacao.js';
import { avisar } from '../util/aviso.js';
import { registrarFalha, registrarSucesso } from '../util/conexao.js';
import { pegar } from '../util/dom.js';
import { hora, iniciais } from '../util/formatar.js';
import { TEMPLATE_RESPONSAVEIS } from './responsaveis-html.js';
import type { Responsavel } from '../tipos.js';

// ---------- 1. ELEMENTOS ----------
// São encontrados depois que a tela é montada.
let form: HTMLFormElement;
let nomeInput: HTMLInputElement;
let credenciaisInput: HTMLInputElement;
let setorInput: HTMLInputElement;

let corpo: HTMLTableSectionElement;
let tabela: HTMLTableElement;
let busca: HTMLInputElement;
let contagem: HTMLElement;
let vazio: HTMLElement;

type Campo = HTMLInputElement;
let campos: Campo[] = [];

// Paginação da lista: quantos responsáveis por página
const POR_PAGINA = 4;
let paginaAtual = 1;

// Elementos da paginação (encontrados no montar)
let textoPaginacao: HTMLElement;
let paginacaoNav: HTMLElement;
let listaPaginacao: HTMLUListElement;

// ---------- 2. ESTADO ----------
let responsaveis: Responsavel[] = [];

// Evita dois envios enquanto a verificação de credenciais está no ar
let verificando = false;

// Muda a cada montagem/desmontagem para descartar respostas atrasadas.
let geracao = 0;

// setTimeout usado para limpar os erros logo depois de um "reset"
let timerReset: number | null = null;

// ---------- 3. APOIO ----------
function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

function textoDeErro(campo: Campo): string {
  switch (campo.id) {
    case 'responsavel-nome':
      return 'Informe o nome completo do responsável.';
    case 'responsavel-credenciais':
      return 'Informe as credenciais (CRM, COREN etc.).';
    case 'responsavel-setor':
      return 'Informe o setor do responsável.';
    default:
      return 'Preencha este campo.';
  }
}

function blocoDeErro(campo: Campo): HTMLElement {
  return pegar<HTMLElement>(`#${campo.id}-erro`);
}

function mostrarErro(campo: Campo, texto: string): void {
  const bloco = blocoDeErro(campo);
  const mensagem = bloco.querySelector<HTMLElement>('span');

  campo.classList.add('is-invalid');
  campo.setAttribute('aria-invalid', 'true');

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

  if (mensagem) {
    mensagem.textContent = '';
  }

  bloco.hidden = true;
}

function limparTodosOsErros(): void {
  campos.forEach(limparErro);
}

function validarCampo(campo: Campo): boolean {
  const valor = campo.value.trim();

  if (valor.length > 0) {
    limparErro(campo);
    return true;
  }

  mostrarErro(campo, textoDeErro(campo));
  return false;
}

function validarFormulario(): boolean {
  let primeiroComErro: Campo | null = null;

  for (const campo of campos) {
    const valido = validarCampo(campo);

    if (!valido && primeiroComErro === null) {
      primeiroComErro = campo;
    }
  }

  if (primeiroComErro !== null) {
    primeiroComErro.focus();
    return false;
  }

  return true;
}

// ---------- 4. LISTA ----------
function criarLinha(responsavel: Responsavel): HTMLTableRowElement {
  const linha = document.createElement('tr');

  const celulaNome = document.createElement('td');
  const pessoa = document.createElement('div');
  pessoa.className = 'mr-responsavel-pessoa';

  const avatar = document.createElement('span');
  avatar.className = 'mr-responsavel-avatar';
  avatar.setAttribute('aria-hidden', 'true');
  avatar.textContent = iniciais(responsavel.nome);

  const nome = document.createElement('strong');
  nome.textContent = responsavel.nome;

  pessoa.append(avatar, nome);
  celulaNome.append(pessoa);

  const celulaCredenciais = document.createElement('td');
  celulaCredenciais.textContent = responsavel.credenciais;

  const celulaSetor = document.createElement('td');
  celulaSetor.textContent = responsavel.setor;

  linha.append(celulaNome, celulaCredenciais, celulaSetor);
  return linha;
}

function desenharLista(): void {
  const termo = normalizar(busca.value);

  const filtrados = responsaveis
    .filter((responsavel) => {
      if (termo === '') {
        return true;
      }

      return normalizar(
        `${responsavel.nome} ${responsavel.credenciais} ${responsavel.setor}`
      ).includes(termo);
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

  const semResultados = filtrados.length === 0;
  tabela.hidden = semResultados;

  contagem.textContent = termo === ''
    ? `${responsaveis.length} ${responsaveis.length === 1 ? 'responsável' : 'responsáveis'}`
    : `${filtrados.length} de ${responsaveis.length} responsáveis`;

  if (semResultados) {
    corpo.replaceChildren();
    vazio.hidden = false;
    vazio.textContent = responsaveis.length === 0
      ? 'Nenhum responsável cadastrado ainda. Use o formulário ao lado.'
      : `Nenhum responsável encontrado para “${busca.value.trim()}”.`;
    textoPaginacao.textContent = '';
    desenharPaginacao(0);
    return;
  }

  vazio.hidden = true;
  vazio.textContent = '';

  // Calcula a página atual e desenha só os itens dela.
  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  paginaAtual = Math.min(Math.max(paginaAtual, 1), totalPaginas);

  const inicio = (paginaAtual - 1) * POR_PAGINA;
  const visiveis = filtrados.slice(inicio, inicio + POR_PAGINA);

  corpo.replaceChildren(...visiveis.map(criarLinha));

  const de = inicio + 1;
  const ate = Math.min(inicio + POR_PAGINA, filtrados.length);
  textoPaginacao.textContent =
    `Mostrando ${de}–${ate} de ${filtrados.length} ` +
    (filtrados.length === 1 ? 'responsável' : 'responsáveis');

  desenharPaginacao(filtrados.length);
}

// Desenha os botões de página (1, 2, 3… e ‹ ›)
function desenharPaginacao(total: number): void {
  listaPaginacao.replaceChildren();

  const totalPaginas = Math.ceil(total / POR_PAGINA);

  // Com uma página só, o texto informa o total e os botões não aparecem.
  if (totalPaginas < 2) {
    paginacaoNav.hidden = true;
    return;
  }

  paginacaoNav.hidden = false;

  const adicionarBotao = (
    rotulo: string,
    destino: number,
    desabilitado: boolean,
    ariaLabel: string,
  ): void => {
    const item = document.createElement('li');
    item.className = `page-item${desabilitado ? ' disabled' : ''}`;

    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'page-link';
    botao.textContent = rotulo;
    botao.setAttribute('aria-label', ariaLabel);
    botao.disabled = desabilitado;
    botao.addEventListener('click', () => {
      paginaAtual = destino;
      desenharLista();
    });

    item.append(botao);
    listaPaginacao.append(item);
  };

  adicionarBotao('‹', paginaAtual - 1, paginaAtual === 1, 'Página anterior');

  for (let numero = 1; numero <= totalPaginas; numero += 1) {
    const item = document.createElement('li');
    item.className = `page-item${numero === paginaAtual ? ' active' : ''}`;

    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'page-link';
    botao.textContent = String(numero);
    botao.setAttribute('aria-label', `Página ${numero}`);

    if (numero === paginaAtual) {
      botao.setAttribute('aria-current', 'page');
    }

    botao.addEventListener('click', () => {
      paginaAtual = numero;
      desenharLista();
    });

    item.append(botao);
    listaPaginacao.append(item);
  }

  adicionarBotao('›', paginaAtual + 1, paginaAtual === totalPaginas, 'Próxima página');
}

// Ao digitar na busca, volta para a primeira página
function aoBuscar(): void {
  paginaAtual = 1;
  desenharLista();
}

async function carregar(): Promise<void> {
  const minhaGeracao = geracao;

  try {
    const lista = await listarResponsaveis();
    if (minhaGeracao !== geracao) return; // saiu da tela: descarta a resposta
    responsaveis = lista;
    desenharLista();
    registrarSucesso();
  } catch (erro) {
    if (minhaGeracao !== geracao) return;

    const mensagem = erro instanceof Error
      ? erro.message
      : 'Não foi possível carregar os responsáveis.';

    avisar(mensagem, 'erro');
    registrarFalha();

    tabela.hidden = true;
    vazio.hidden = false;
    vazio.textContent = 'Não foi possível carregar os responsáveis.';
    contagem.textContent = '—';
  }
}

// ---------- 5. ENVIO ----------
// Grava o responsável e devolve o resultado (sucesso com a hora, ou a falha)
async function cadastrar(): Promise<ResultadoConfirmacao> {
  try {
    const novo = await cadastrarResponsavel({
      nome: nomeInput.value.trim(),
      credenciais: credenciaisInput.value.trim(),
      setor: setorInput.value.trim(),
    });

    responsaveis = [...responsaveis, novo];
    desenharLista();

    form.reset();
    limparTodosOsErros();

    return { ok: true, hora: hora(new Date().toISOString()) };
  } catch (erro) {
    const mensagem = erro instanceof ErroApi && erro.status === 0
      ? 'Sem conexão com o servidor. Tente de novo.'
      : erro instanceof Error
        ? erro.message
        : 'Não foi possível cadastrar o responsável.';

    // 409 = já existe alguém com essas credenciais (conflito do back-end)
    if (erro instanceof ErroApi && erro.status === 409) {
      mostrarErro(credenciaisInput, mensagem);
      return falha('Credenciais já cadastradas', mensagem);
    }

    // 422 = dado recusado pelo back-end (ex.: credencial em formato inválido)
    if (erro instanceof ErroApi && erro.status === 422) {
      mostrarErro(credenciaisInput, mensagem);
      return falha('Dados recusados', mensagem);
    }

    return falha('Não foi possível cadastrar', mensagem);
  }
}

// Monta o resumo mostrado no modal de confirmação
function montarResumo(): ResumoConfirmacao {
  const nome = nomeInput.value.trim();
  const credenciais = credenciaisInput.value.trim();
  const setor = setorInput.value.trim();

  return {
    titulo: 'Cadastrar este responsável?',
    subtitulo: 'Confira os dados de quem vai poder retirar ativos.',
    icone: 'bi-person-plus',
    destaque: { tipo: 'pessoa', titulo: nome, meta: credenciais },
    linhas: [
      { rotulo: 'Credenciais', valor: credenciais },
      { rotulo: 'Setor', valor: setor },
      { rotulo: 'Permissão', valor: 'Pode retirar e devolver ativos' },
    ],
    aviso: 'O nome passa a aparecer na retirada assim que você confirmar.',
    textoConfirmar: 'Cadastrar responsável',
    sucessoTitulo: 'Responsável cadastrado',
    sucessoTexto: `${nome} já pode retirar ativos.`,
  };
}

// ---------- 6. EVENTOS ----------
// Liga os eventos do formulário e da lista (chamado no montar).
function ligarEventos(): void {
for (const campo of campos) {
  campo.addEventListener('input', () => {
    if (campo.classList.contains('is-invalid') && campo.value.trim() !== '') {
      limparErro(campo);
    }
  });
}

form.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  if (verificando || !validarFormulario()) {
    return;
  }

  // 1) Antes de pedir confirmação, procura quem já usa essas credenciais.
  //    Primeiro na lista já carregada (instantâneo e ignora maiúsculas);
  //    se não achar, pergunta ao back-end (pode ter sido criado em outra aba).
  const credenciais = credenciaisInput.value.trim();
  let existente: Responsavel | null =
    responsaveis.find((item) => normalizar(item.credenciais) === normalizar(credenciais)) ?? null;

  verificando = true;

  if (existente === null) {
    try {
      existente = await buscarResponsavelPorCredenciais(credenciais);
    } catch {
      // Não deu para verificar agora (rede): segue para a confirmação e o
      // próprio cadastro mostra o erro depois.
    }
  }

  verificando = false;

  // 2) Se alguém já usa, não abre a confirmação: só o alerta no campo.
  //    A animação de falha do modal fica reservada para a gravação (409).
  if (existente !== null) {
    mostrarErro(credenciaisInput, `Já existe um responsável com as credenciais "${credenciais}".`);
    credenciaisInput.focus();
    return;
  }

  // 3) Tudo livre: confirma os dados em um modal central antes de gravar
  confirmarAcao(montarResumo(), cadastrar, {
    // Ao voltar (inclusive depois de um conflito), foca o campo com problema
    // e mantém tudo o que foi digitado para a correção.
    aoVoltar: () => {
      const comErro = campos.find((campo) => campo.classList.contains('is-invalid'));
      (comErro ?? nomeInput).focus();
    },
  });
});

form.addEventListener('reset', () => {
  // Um "reset" por vez: cancela um timer anterior que ainda não rodou.
  if (timerReset !== null) window.clearTimeout(timerReset);

  timerReset = window.setTimeout(() => {
    timerReset = null;
    limparTodosOsErros();
    nomeInput.focus();
  }, 0);
});

busca.addEventListener('input', aoBuscar);
}

// ============================================================
// MONTAR / DESMONTAR (chamados pelo roteador)
// ============================================================

/** Desenha a tela dentro de #conteudo e liga tudo o que ela precisa. */
export function montar(container: HTMLElement): void {
  responsaveis = [];
  verificando = false;
  paginaAtual = 1;
  geracao += 1;

  // O HTML da tela (que antes ficava no responsaveis.html) vem deste módulo.
  container.innerHTML = TEMPLATE_RESPONSAVEIS;

  // Agora que o HTML existe, encontramos os elementos da tela.
  form = pegar<HTMLFormElement>('#form-responsavel');
  nomeInput = pegar<HTMLInputElement>('#responsavel-nome');
  credenciaisInput = pegar<HTMLInputElement>('#responsavel-credenciais');
  setorInput = pegar<HTMLInputElement>('#responsavel-setor');
  corpo = pegar<HTMLTableSectionElement>('#corpo-responsaveis');
  tabela = pegar<HTMLTableElement>('.mr-tabela-responsaveis');
  busca = pegar<HTMLInputElement>('#busca-responsaveis');
  contagem = pegar<HTMLElement>('#contagem-responsaveis');
  vazio = pegar<HTMLElement>('#responsaveis-vazio');
  textoPaginacao = pegar<HTMLElement>('#texto-paginacao-responsaveis');
  paginacaoNav = pegar<HTMLElement>('#paginacao-responsaveis-nav');
  listaPaginacao = pegar<HTMLUListElement>('#paginacao-responsaveis');
  campos = [nomeInput, credenciaisInput, setorInput];

  ligarEventos();

  tabela.hidden = true;
  vazio.hidden = true;
  contagem.textContent = 'Carregando...';

  void carregar();
}

/** Para tudo o que a tela deixou rodando. */
export function desmontar(): void {
  geracao += 1;

  if (timerReset !== null) {
    window.clearTimeout(timerReset);
    timerReset = null;
  }

  // Zera o estado da tela (o próximo montar começa do zero).
  responsaveis = [];
  verificando = false;
  paginaAtual = 1;
}
