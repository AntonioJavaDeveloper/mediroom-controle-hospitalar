// ============================================================
// devolucao.ts (F-13): modal de devolução (check-in)
// Referência: design 06 · Devolução (check-in) / 07 · concluída / M3
// ============================================================

// ---------- 1. IMPORTS ----------
import * as api from '../api/api.js';                       // funções que falam com a API
import { ErroApi } from '../api/erros.js';                  // erro com status HTTP
import { pegar } from '../util/dom.js';                     // busca um elemento pelo seletor
import { avisar } from '../util/aviso.js';                  // toast de sucesso/erro
import { avisarMovimentacao } from '../util/eventos.js';    // avisa o painel para atualizar
import { data, duracao, hora } from '../util/formatar.js';  // data, hora e duração
import { tipoDoRecurso } from '../tipos.js';
import type { Recurso, Reserva } from '../tipos.js';

// ---------- 2. ELEMENTOS DO MODAL ----------
const elModal = pegar<HTMLElement>('#modal-devolucao');
const form = pegar<HTMLFormElement>('#form-devolucao');
const botao = pegar<HTMLButtonElement>('#btn-confirmar-devolucao');

const subtitulo = pegar<HTMLElement>('#modal-devolucao-subtitulo');

const nome = pegar<HTMLElement>('#devolucao-nome');
const patrimonio = pegar<HTMLElement>('#devolucao-patrimonio');
const icone = pegar<HTMLElement>('#devolucao-icone');
const status = pegar<HTMLElement>('#devolucao-status');

const retiradoPor = pegar<HTMLElement>('#devolucao-responsavel');
const procedimento = pegar<HTMLElement>('#devolucao-procedimento');
const retirada = pegar<HTMLElement>('#devolucao-retirada');
const dataDevolucao = pegar<HTMLElement>('#devolucao-data');
const tempoUso = pegar<HTMLElement>('#devolucao-tempo');

const spinner = pegar<HTMLElement>('#devolucao-spinner');
const iconeConfirmar = pegar<HTMLElement>('#devolucao-icone-confirmar');
const textoConfirmar = pegar<HTMLElement>('#devolucao-texto-confirmar');

// Guarda o que está sendo devolvido (começa vazio).
let recursoAtual: Recurso | null = null;
let reservaAtual: Reserva | null = null;
let rotuloAcao = 'Confirmar devolução';
let botaoQueAbriu: HTMLElement | null = null;
let modalVisivel = false;
let modalPronto = false;

// ---------- 3. APOIO ----------
function prepararEnvio(ocupado: boolean): void {
  botao.disabled = ocupado;
  botao.setAttribute('aria-busy', String(ocupado));

  spinner.hidden = !ocupado;
  iconeConfirmar.hidden = ocupado;
  textoConfirmar.textContent = ocupado ? 'Registrando...' : rotuloAcao;
}

function fecharModal(): void {
  if (!modalVisivel) {
    return;
  }

  const modal = bootstrap.Modal.getOrCreateInstance(elModal);

  // Se a confirmação acontecer durante a animação de abertura, o Bootstrap
  // ignora o hide(); nesse caso, fechamos assim que o modal terminar de abrir.
  if (modalPronto) {
    modal.hide();
    return;
  }

  elModal.addEventListener('shown.bs.modal', () => modal.hide(), { once: true });
}

function mensagemAoDesfazer(erro: unknown): string {
  if (erro instanceof ErroApi) {
    if (erro.status === 0) {
      return 'Sem conexão com o servidor. Tente de novo.';
    }

    if (erro.status === 409) {
      return 'Não foi possível desfazer: o recurso já foi reservado novamente.';
    }

    if (erro.status === 422) {
      return 'Não foi possível desfazer: o prazo expirou ou a reserva não está mais devolvida.';
    }

    if (erro.status === 404) {
      return 'A reserva não foi encontrada. Atualize a página e tente de novo.';
    }

    return erro.message;
  }

  return 'Não foi possível desfazer a devolução. Tente de novo.';
}

// ---------- 4. ABRIR O MODAL ----------
export function abrirDevolucao(recurso: Recurso, reserva: Reserva): void {
  // Se o painel estava desatualizado, avisa em vez de liberar algo que já está livre.
  if (recurso.disponivel || reserva.data_devolucao !== null) {
    avisar(`${recurso.nome} já está disponível para retirada.`, 'erro');
    return;
  }

  const tipo = tipoDoRecurso(recurso);
  const sala = tipo === 'sala';

  recursoAtual = recurso;
  reservaAtual = reserva;
  rotuloAcao = sala ? 'Liberar sala' : 'Confirmar devolução';

  // O Bootstrap devolve o foco sozinho só quando o modal é aberto por
  // data-bs-toggle. Como o card chama abrirDevolucao(), guardamos o botão aqui.
  botaoQueAbriu = document.activeElement instanceof HTMLElement
    ? document.activeElement
    : null;

  form.reset();                  // limpa a observação da vez anterior
  prepararEnvio(false);

  nome.textContent = recurso.nome;
  patrimonio.textContent = recurso.patrimonio;
  icone.className = sala ? 'bi bi-door-open' : 'bi bi-box-seam';
  status.textContent = 'Em uso';

  subtitulo.textContent = sala
    ? 'Confira os dados antes de liberar a sala.'
    : 'Confira os dados antes de liberar o equipamento.';

  retiradoPor.textContent = reserva.setor
    ? `${reserva.responsavel} · ${reserva.setor}`
    : reserva.responsavel;
  procedimento.textContent = reserva.procedimento;
  retirada.textContent = `${hora(reserva.data_retirada)} · ${data(reserva.data_retirada)}`;

  // A devolução é registrada no servidor na hora do envio; aqui mostramos
  // o horário previsto, como no design ("(agora)").
  const agora = new Date().toISOString();
  dataDevolucao.textContent = `${data(agora)} · ${hora(agora)} (agora)`;
  tempoUso.textContent = duracao(reserva.data_retirada, null);

  modalVisivel = true;
  modalPronto = false;
  bootstrap.Modal.getOrCreateInstance(elModal).show();
}

elModal.addEventListener('shown.bs.modal', () => {
  modalPronto = true;
});

// ---------- 5. ENVIO ----------
async function registrarDevolucao(): Promise<void> {
  // Guarda em variáveis locais: se o usuário fechar o modal durante o envio,
  // o estado global é limpo, mas este envio termina de forma previsível.
  const recurso = recursoAtual;
  const reserva = reservaAtual;

  if (recurso === null || reserva === null) {
    return;
  }

  prepararEnvio(true);

  try {
    const devolvida = await api.registrarDevolucao(reserva.id);

    // Sucesso (tela 07): fecha o modal, mostra o toast e avisa o painel.
    fecharModal();

    avisar(`${recurso.nome} já está disponível.`, 'sucesso', {
      titulo: 'Devolução registrada',
      duracao: 10000,
      acao: {
        rotulo: 'Desfazer',
        executar: async () => {
          try {
            const reaberta = await api.desfazerDevolucao(devolvida.id);

            avisarMovimentacao({ tipo: 'retirada', reserva: reaberta });
            avisar(`${recurso.nome} voltou para Em uso.`, 'sucesso', {
              titulo: 'Devolução desfeita',
            });
          } catch (erro) {
            avisar(mensagemAoDesfazer(erro), 'erro');
          }
        },
      },
    });

    avisarMovimentacao({ tipo: 'devolucao', reserva: devolvida });
  } catch (erro) {
    // Erro: toast com a mensagem da API, mantendo o modal aberto.
    const mensagem = erro instanceof ErroApi && erro.status === 0
      ? 'Sem conexão com o servidor. Tente de novo.'
      : erro instanceof Error
        ? erro.message
        : 'Não foi possível registrar a devolução.';

    avisar(mensagem, 'erro');
  } finally {
    prepararEnvio(false);
  }
}

form.addEventListener('submit', (evento) => {
  evento.preventDefault();               // não deixa a página recarregar

  if (recursoAtual === null || reservaAtual === null || botao.disabled) {
    return;
  }

  void registrarDevolucao();
});

// ---------- 6. FECHAR ----------
// Esc, Cancelar ou clique no fundo: devolve o foco ao botão que abriu e
// limpa o estado para um próximo uso.
elModal.addEventListener('hidden.bs.modal', () => {
  modalVisivel = false;
  modalPronto = false;

  if (botaoQueAbriu?.isConnected) {
    botaoQueAbriu.focus();
  }

  botaoQueAbriu = null;
  recursoAtual = null;
  reservaAtual = null;
});
