// ============================================================
// responsaveis.ts: cadastro e consulta de responsáveis
// Contrato: GET/POST /api/responsavel (nome, credenciais, setor)
// ============================================================

import { cadastrarResponsavel, listarResponsaveis } from '../api/api.js';
import { ErroApi } from '../api/erros.js';
import { montarLayout } from '../componentes/layout.js';
import { avisar } from '../util/aviso.js';
import { registrarFalha, registrarSucesso } from '../util/conexao.js';
import { pegar } from '../util/dom.js';
import type { Responsavel } from '../tipos.js';

// ---------- 1. ELEMENTOS ----------
const form = pegar<HTMLFormElement>('#form-responsavel');
const nomeInput = pegar<HTMLInputElement>('#responsavel-nome');
const credenciaisInput = pegar<HTMLInputElement>('#responsavel-credenciais');
const setorInput = pegar<HTMLInputElement>('#responsavel-setor');

const botao = pegar<HTMLButtonElement>('#btn-cadastrar-responsavel');
const spinner = pegar<HTMLElement>('#responsavel-spinner');
const icone = pegar<HTMLElement>('#responsavel-icone');
const textoBotao = pegar<HTMLElement>('#responsavel-texto-btn');

const corpo = pegar<HTMLTableSectionElement>('#corpo-responsaveis');
const tabela = pegar<HTMLTableElement>('.mr-tabela-responsaveis');
const busca = pegar<HTMLInputElement>('#busca-responsaveis');
const contagem = pegar<HTMLElement>('#contagem-responsaveis');
const vazio = pegar<HTMLElement>('#responsaveis-vazio');

type Campo = HTMLInputElement;
const campos: Campo[] = [nomeInput, credenciaisInput, setorInput];

// ---------- 2. ESTADO ----------
let responsaveis: Responsavel[] = [];

// ---------- 3. APOIO ----------
function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

function iniciais(nomeCompleto: string): string {
  const semTitulo = nomeCompleto.replace(/^(Dr\.|Dra\.|Enf\.|Enfª)\s+/u, '').trim();
  const partes = semTitulo.split(/\s+/u).filter(Boolean);

  return `${partes[0]?.charAt(0) ?? ''}${partes[1]?.charAt(0) ?? ''}`.toUpperCase();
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

  corpo.replaceChildren(...filtrados.map(criarLinha));

  const semResultados = filtrados.length === 0;
  tabela.hidden = semResultados;

  if (semResultados) {
    vazio.hidden = false;
    vazio.textContent = responsaveis.length === 0
      ? 'Nenhum responsável cadastrado ainda. Use o formulário ao lado.'
      : `Nenhum responsável encontrado para “${busca.value.trim()}”.`;
  } else {
    vazio.hidden = true;
    vazio.textContent = '';
  }

  contagem.textContent = termo === ''
    ? `${responsaveis.length} ${responsaveis.length === 1 ? 'responsável' : 'responsáveis'}`
    : `${filtrados.length} de ${responsaveis.length} responsáveis`;
}

async function carregar(): Promise<void> {
  try {
    responsaveis = await listarResponsaveis();
    desenharLista();
    registrarSucesso();
  } catch (erro) {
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
function prepararEnvio(ocupado: boolean): void {
  botao.disabled = ocupado;
  botao.setAttribute('aria-busy', String(ocupado));

  spinner.hidden = !ocupado;
  icone.hidden = ocupado;
  textoBotao.textContent = ocupado ? 'Cadastrando...' : 'Cadastrar responsável';
}

async function enviar(): Promise<void> {
  if (botao.disabled) {
    return;
  }

  prepararEnvio(true);

  try {
    const novo = await cadastrarResponsavel({
      nome: nomeInput.value.trim(),
      credenciais: credenciaisInput.value.trim(),
      setor: setorInput.value.trim(),
    });

    responsaveis = [...responsaveis, novo];
    desenharLista();

    avisar(`Responsável cadastrado: ${novo.nome}.`);

    form.reset();
    limparTodosOsErros();
    nomeInput.focus();
  } catch (erro) {
    const mensagem = erro instanceof ErroApi && erro.status === 0
      ? 'Sem conexão com o servidor. Tente de novo.'
      : erro instanceof Error
        ? erro.message
        : 'Não foi possível cadastrar o responsável.';

    if (
      erro instanceof ErroApi &&
      erro.status === 400 &&
      normalizar(mensagem).includes('credencial')
    ) {
      mostrarErro(credenciaisInput, mensagem);
      credenciaisInput.focus();
    } else {
      avisar(mensagem, 'erro');
    }
  } finally {
    prepararEnvio(false);
  }
}

// ---------- 6. EVENTOS ----------
for (const campo of campos) {
  campo.addEventListener('input', () => {
    if (campo.classList.contains('is-invalid') && campo.value.trim() !== '') {
      limparErro(campo);
    }
  });
}

form.addEventListener('submit', (evento) => {
  evento.preventDefault();

  if (!validarFormulario()) {
    return;
  }

  void enviar();
});

form.addEventListener('reset', () => {
  window.setTimeout(() => {
    limparTodosOsErros();
    nomeInput.focus();
  }, 0);
});

busca.addEventListener('input', desenharLista);

// ---------- 7. INÍCIO ----------
montarLayout('responsaveis');
tabela.hidden = true;
vazio.hidden = true;
contagem.textContent = 'Carregando...';
void carregar();
