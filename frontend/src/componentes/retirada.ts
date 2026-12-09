// ============================================================
// retirada.ts (F-22): gaveta de retirada com validação
// ============================================================

// ---------- 1. IMPORTS ----------
import * as api from '../api/api.js';                       // funções que falam com a API
import { USUARIO_ATUAL } from '../api/config.js';           // usuário logado
import { ErroApi } from '../api/erros.js';                  // erro com status HTTP
import { pegar } from '../util/dom.js';                     // busca um elemento pelo seletor
import { avisar } from '../util/aviso.js';                  // toast de sucesso/erro
import { avisarMovimentacao } from '../util/eventos.js';    // avisa o painel para atualizar
import { data, hora } from '../util/formatar.js';           // formatação de data/hora
import { tipoDoRecurso } from '../tipos.js';
import { limparConflito, mostrarConflito } from './conflito.js'; // F-07: bloqueio de conflito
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
const blocoRecurso = pegar<HTMLElement>('.mr-gaveta-recurso');
const rotuloRecurso = pegar<HTMLElement>('#retirada-recurso-rotulo');

const resumoErro = pegar<HTMLElement>('#retirada-resumo-erro');
const resumoErroTexto = pegar<HTMLElement>('#retirada-resumo-erro-texto');

const spinner = pegar<HTMLElement>('#retirada-spinner');
const iconeConfirmar = pegar<HTMLElement>('#retirada-icone-confirmar');
const textoConfirmar = pegar<HTMLElement>('#retirada-texto-confirmar');

// Campos que a F-22 valida. A observação é opcional.
type Campo = HTMLInputElement | HTMLSelectElement;
const campos: Campo[] = [responsavel, equipe, procedimento];

// Usado só enquanto a lista da API não chega (ou se ela falhar).
const RESPONSAVEIS_PADRAO: Responsavel[] = [
  { id: 'local-1', nome: USUARIO_ATUAL.nome, credenciais: USUARIO_ATUAL.registro, setor: 'UTI Adulto' },
  { id: 'local-2', nome: 'Dr. Rafael Costa', credenciais: 'CRM-SP 112.358', setor: 'Emergência' },
  { id: 'local-3', nome: 'Enf. Juliana Alves', credenciais: 'COREN-SP 654.321', setor: 'UTI Adulto' },
];

let responsaveis: Responsavel[] = [...RESPONSAVEIS_PADRAO];

// Guarda o recurso que está sendo retirado (começa vazio).
let recursoAtual: Recurso | null = null;
let recursosDisponiveis: Recurso[] = [];
let modoSelecao = false;         // gaveta aberta pelo botão "Nova retirada"
let resumoAtivo = false;
let irParaBusca = false;
let botaoQueAbriu: HTMLElement | null = null;

// ---------- 3. APOIO ----------
function iniciais(nomeCompleto: string): string {
  const semTitulo = nomeCompleto.replace(/^(Dr\.|Dra\.|Enf\.|Enfª)\s+/u, '').trim();
  const partes = semTitulo.split(/\s+/u).filter(Boolean);

  return `${partes[0]?.charAt(0) ?? ''}${partes[1]?.charAt(0) ?? ''}`.toUpperCase();
}

function responsavelSelecionado(): Responsavel | undefined {
  return responsaveis.find((pessoa) => String(pessoa.id) === responsavel.value);
}

function atualizarAvatar(): void {
  const pessoa = responsavelSelecionado();
  const texto = pessoa?.nome ?? responsavel.selectedOptions[0]?.text ?? '';
  avatar.textContent = iniciais(texto);
}

function montarOpcoes(): void {
  responsavel.replaceChildren(
    ...responsaveis.map((pessoa) => {
      const opcao = document.createElement('option');
      opcao.value = String(pessoa.id);
      opcao.textContent = `${pessoa.nome} · ${pessoa.credenciais}`;
      return opcao;
    })
  );

  if (responsaveis.length === 0) {
    const vazia = document.createElement('option');
    vazia.value = '';
    vazia.textContent = 'Nenhum responsável cadastrado';
    vazia.disabled = true;
    vazia.selected = true;
    responsavel.append(vazia);
  }
}

// Setores cadastrados que ainda não existem no select de equipe entram como opção.
function garantirSetoresNaEquipe(): void {
  const existentes = new Set(Array.from(equipe.options).map((item) => item.value));

  for (const pessoa of responsaveis) {
    const setor = pessoa.setor.trim();

    if (setor === '' || existentes.has(setor)) {
      continue;
    }

    const opcao = document.createElement('option');
    opcao.value = setor;
    opcao.textContent = setor;
    equipe.append(opcao);
    existentes.add(setor);
  }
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
  const valorAnterior = responsavel.value;

  try {
    const lista = await api.listarResponsaveis();

    if (lista.length > 0) {
      responsaveis = lista;
    }
  } catch {
    // Mantém o fallback local para a retirada não ficar sem opções.
  }

  montarOpcoes();
  garantirSetoresNaEquipe();

  const atual = responsaveis.find((pessoa) => pessoa.nome === USUARIO_ATUAL.nome)
    ?? responsaveis[0];

  const valorFinal = valorAnterior !== '' &&
    responsaveis.some((pessoa) => String(pessoa.id) === valorAnterior)
    ? valorAnterior
    : atual
      ? String(atual.id)
      : '';

  responsavel.value = valorFinal;
  atualizarAvatar();
  sincronizarEquipe();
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

function limparTodosOsErros(): void {
  campos.forEach(limparErro);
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
  blocoRecurso.classList.toggle('mr-sem-recurso', ativo);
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

  // Já preenche o responsável com quem está logado (prevenção de erros).
  const atual = responsaveis.find((pessoa) => pessoa.nome === USUARIO_ATUAL.nome)
    ?? responsaveis[0];

  responsavel.value = atual ? String(atual.id) : '';
  atualizarAvatar();
  sincronizarEquipe();

  preencherDataHora();

  // O Bootstrap cuida de Esc, do foco dentro da gaveta, do fundo escuro
  // e de devolver o foco ao botão que abriu.
  bootstrap.Offcanvas.getOrCreateInstance(elGaveta).show();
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

  botao.disabled = true;

  const atual = responsaveis.find((pessoa) => pessoa.nome === USUARIO_ATUAL.nome)
    ?? responsaveis[0];

  responsavel.value = atual ? String(atual.id) : '';
  atualizarAvatar();
  sincronizarEquipe();

  preencherDataHora();

  bootstrap.Offcanvas.getOrCreateInstance(elGaveta).show();
  seletorRecurso.focus();

  void carregarRecursosParaSelecao();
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
  });
}

responsavel.addEventListener('change', () => {
  atualizarAvatar();
  sincronizarEquipe();
});

seletorRecurso.addEventListener('change', () => {
  const recurso = recursosDisponiveis.find((item) => item.id === seletorRecurso.value) ?? null;

  recursoAtual = recurso;

  if (recurso === null) {
    definirSemRecurso(true);
    detalhesRecurso.hidden = true;
    trocar.hidden = true;
    botao.disabled = true;
    return;
  }

  atualizarResumoDoRecurso(recurso);
  definirSemRecurso(false);
  seletorRecurso.hidden = true;
  detalhesRecurso.hidden = false;
  trocar.hidden = false;
  botao.disabled = false;
  procedimento.focus();
});

// ---------- 8. ENVIO ----------
function prepararEnvio(ocupado: boolean): void {
  // No conflito o recurso está em uso: o botão continua desabilitado mesmo
  // depois que a requisição termina (o conflito tem o seu próprio rodapé).
  const emConflito = elGaveta.classList.contains('mr-em-conflito');

  botao.disabled = ocupado || emConflito;
  botao.setAttribute('aria-busy', String(ocupado));

  spinner.hidden = !ocupado;
  iconeConfirmar.hidden = ocupado;
  textoConfirmar.textContent = ocupado ? 'Registrando...' : 'Confirmar retirada';
}

function fecharGaveta(): void {
  bootstrap.Offcanvas.getOrCreateInstance(elGaveta).hide();
}

function reservaDoErro(dados: unknown): Reserva | null {
  return dados !== null && typeof dados === 'object' ? (dados as Reserva) : null;
}

async function registrarRetirada(recurso: Recurso): Promise<void> {
  const selecionado = responsavelSelecionado();

  if (!selecionado) {
    avisar('Selecione um responsável válido.', 'erro');
    return;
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

    // Sucesso: fecha a gaveta, mostra o toast e avisa o painel.
    fecharGaveta();

    const verbo = tipoDoRecurso(recurso) === 'sala' ? 'reservada' : 'retirado';
    avisar(`${recurso.nome} ${verbo} às ${hora(reserva.data_retirada)}`);

    avisarMovimentacao({ tipo: 'retirada', reserva });
  } catch (erro) {
    if (erro instanceof ErroApi && erro.status === 409) {
      // F-07: outra equipe chegou primeiro.
      mostrarConflito(recurso, reservaDoErro(erro.dados));
      return;
    }

    // Outros erros: toast, mantendo o que o usuário digitou.
    const mensagem = erro instanceof Error
      ? erro.message
      : 'Não foi possível registrar a retirada.';

    avisar(mensagem, 'erro');
  } finally {
    prepararEnvio(false);
  }
}

form.addEventListener('submit', (evento) => {
  evento.preventDefault();               // não deixa a página recarregar

  if (recursoAtual === null || botao.disabled) {
    return;
  }

  if (!validarFormulario()) {
    return;                              // faltou campo: os erros já aparecem na tela
  }

  void registrarRetirada(recursoAtual);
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
    botao.disabled = true;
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

// Monta o fallback na hora e atualiza com a lista da API em seguida.
montarOpcoes();
garantirSetoresNaEquipe();
atualizarAvatar();
void carregarResponsaveis();
