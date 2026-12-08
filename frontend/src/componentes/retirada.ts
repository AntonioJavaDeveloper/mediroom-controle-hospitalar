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
import type { Recurso, Reserva } from '../tipos.js';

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

const resumoErro = pegar<HTMLElement>('#retirada-resumo-erro');
const resumoErroTexto = pegar<HTMLElement>('#retirada-resumo-erro-texto');

const spinner = pegar<HTMLElement>('#retirada-spinner');
const iconeConfirmar = pegar<HTMLElement>('#retirada-icone-confirmar');
const textoConfirmar = pegar<HTMLElement>('#retirada-texto-confirmar');

// Campos que a F-22 valida. A observação é opcional.
type Campo = HTMLInputElement | HTMLSelectElement;
const campos: Campo[] = [responsavel, equipe, procedimento];

const RESPONSAVEIS = [
  { nome: USUARIO_ATUAL.nome, registro: USUARIO_ATUAL.registro },
  { nome: 'Dr. Rafael Costa', registro: 'CRM-SP 112.358' },
  { nome: 'Enf. Juliana Alves', registro: 'COREN-SP 654.321' },
];

// Guarda o recurso que está sendo retirado (começa vazio).
let recursoAtual: Recurso | null = null;
let resumoAtivo = false;
let irParaBusca = false;
let botaoQueAbriu: HTMLElement | null = null;

// ---------- 3. APOIO ----------
function iniciais(nomeCompleto: string): string {
  const semTitulo = nomeCompleto.replace(/^(Dr\.|Dra\.|Enf\.|Enfª)\s+/u, '').trim();
  const partes = semTitulo.split(/\s+/u).filter(Boolean);

  return `${partes[0]?.charAt(0) ?? ''}${partes[1]?.charAt(0) ?? ''}`.toUpperCase();
}

function atualizarAvatar(): void {
  avatar.textContent = iniciais(responsavel.value);
}

function montarResponsaveis(): void {
  responsavel.replaceChildren(
    ...RESPONSAVEIS.map((pessoa) => {
      const opcao = document.createElement('option');
      opcao.value = pessoa.nome;
      opcao.textContent = `${pessoa.nome} · ${pessoa.registro}`;
      return opcao;
    })
  );

  responsavel.value = USUARIO_ATUAL.nome;
  atualizarAvatar();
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
export function abrirRetirada(recurso: Recurso): void {
  if (!recurso.disponivel) {
    avisar(`${recurso.nome} não está disponível para retirada.`, 'erro');
    return;
  }

  recursoAtual = recurso;
  irParaBusca = false;

  // O Bootstrap só devolve o foco sozinho quando a gaveta é aberta pelo
  // data-bs-toggle. Como o card chama abrirRetirada(), guardamos o botão aqui.
  botaoQueAbriu = document.activeElement instanceof HTMLElement
    ? document.activeElement
    : null;

  form.reset();                  // limpa o que sobrou da vez anterior
  limparConflito();              // a gaveta pode ter ficado no estado de conflito
  limparTodosOsErros();

  const tipo = tipoDoRecurso(recurso);

  subtitulo.textContent = tipo === 'sala'
    ? 'A sala ficará indisponível até a devolução.'
    : 'O equipamento ficará indisponível até a devolução.';

  nome.textContent = recurso.nome;
  patrimonio.textContent = recurso.patrimonio;
  icone.className = tipo === 'sala' ? 'bi bi-door-open' : 'bi bi-box-seam';

  status.className = 'mr-badge mr-badge-livre mr-badge-dot';
  status.textContent = 'Disponível';

  // Já preenche o responsável com quem está logado (prevenção de erros).
  responsavel.value = USUARIO_ATUAL.nome;
  atualizarAvatar();

  preencherDataHora();

  // O Bootstrap cuida de Esc, do foco dentro da gaveta, do fundo escuro
  // e de devolver o foco ao botão que abriu.
  bootstrap.Offcanvas.getOrCreateInstance(elGaveta).show();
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

responsavel.addEventListener('change', atualizarAvatar);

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
  prepararEnvio(true);

  try {
    const reserva = await api.registrarRetirada({
      recurso_id: recurso.id,
      responsavel: responsavel.value.trim(),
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
// "Trocar" fecha a gaveta e leva o foco para a busca do painel.
trocar.addEventListener('click', () => {
  irParaBusca = true;
  fecharGaveta();
});

elGaveta.addEventListener('hidden.bs.offcanvas', () => {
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

// Monta a lista de responsáveis assim que o módulo carrega.
montarResponsaveis();
