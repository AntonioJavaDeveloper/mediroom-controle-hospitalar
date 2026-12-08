// ============================================================
// retirada.ts (F-22): gaveta de retirada com validação
// ============================================================

// ---------- 1. IMPORTS (todos vêm da base do líder) ----------
import * as api from '../api/api.js';                       // funções que falam com a API
import { USUARIO_ATUAL } from '../api/config.js';           // usuário logado
import { pegar } from '../util/dom.js';                     // busca um elemento pelo seletor
import { avisarMovimentacao } from '../util/eventos.js';    // avisa o painel para atualizar
import type { Recurso } from '../tipos.js';                 // formato de um recurso

// ---------- 2. ELEMENTOS DA GAVETA ----------
// "pegar" funciona como querySelector, mas dá um erro claro se o id não existir.
const elGaveta = pegar('#gaveta-retirada');
const form = pegar<HTMLFormElement>('#form-retirada');
const botao = pegar<HTMLButtonElement>('#btn-confirmar');
const mensagem = pegar('#retirada-mensagem');

const responsavel = pegar<HTMLInputElement>('#responsavel');
const equipe = pegar<HTMLSelectElement>('#equipe');
const procedimento = pegar<HTMLInputElement>('#procedimento');
const observacao = pegar<HTMLTextAreaElement>('#observacao');

// Guarda o recurso que está sendo retirado (começa vazio).
let recursoAtual: Recurso | null = null;

// ---------- 3. MOSTRAR E LIMPAR ERRO ----------
// Deixa o campo vermelho e escreve o texto de erro embaixo dele.
function mostrarErro(campo: HTMLInputElement | HTMLSelectElement, texto: string): void {
  campo.classList.add('is-invalid');              // borda de erro do Bootstrap
  campo.setAttribute('aria-invalid', 'true');     // leitor de tela avisa que há erro
  pegar('#' + campo.id + '-erro').textContent = texto;  // textContent é seguro contra XSS
}

function limparErro(campo: HTMLInputElement | HTMLSelectElement): void {
  campo.classList.remove('is-invalid');
  campo.removeAttribute('aria-invalid');
  pegar('#' + campo.id + '-erro').textContent = '';
}

// ---------- 4. VALIDAÇÃO ----------
// Confere os 3 campos obrigatórios. Devolve true se estiver tudo certo.
function validar(): boolean {
  let tudoCerto = true;
  let primeiroComErro: HTMLInputElement | HTMLSelectElement | null = null;

  if (responsavel.value.trim() === '') {
    mostrarErro(responsavel, 'Informe o responsável pela retirada.');
    tudoCerto = false;
    primeiroComErro = primeiroComErro ?? responsavel;
  } else {
    limparErro(responsavel);
  }

  if (equipe.value === '') {
    mostrarErro(equipe, 'Escolha a equipe solicitante.');
    tudoCerto = false;
    primeiroComErro = primeiroComErro ?? equipe;
  } else {
    limparErro(equipe);
  }

  if (procedimento.value.trim() === '') {
    mostrarErro(procedimento, 'Informe o procedimento para registrar a retirada.');
    tudoCerto = false;
    primeiroComErro = primeiroComErro ?? procedimento;
  } else {
    limparErro(procedimento);
  }

  // O foco vai para o primeiro campo com erro (ajuda quem usa teclado)
  if (primeiroComErro !== null) {
    primeiroComErro.focus();
  }
  return tudoCerto;
}

// ---------- 5. ABRIR A GAVETA ----------
// O card do Dev A chama esta função quando se clica em "Retirar".
export function abrirRetirada(recurso: Recurso): void {
  recursoAtual = recurso;
  form.reset();                  // limpa o que sobrou da vez anterior
  mensagem.textContent = '';
  limparErro(responsavel);
  limparErro(equipe);
  limparErro(procedimento);

  pegar('#retirada-nome').textContent = recurso.nome;
  pegar('#retirada-patrimonio').textContent = recurso.patrimonio;

  // Já preenche o responsável com quem está logado
  responsavel.value = USUARIO_ATUAL.nome;

  // O Bootstrap cuida de Esc, do foco e do fundo escuro
  bootstrap.Offcanvas.getOrCreateInstance(elGaveta).show();
}

// ---------- 6. VALIDAR AO SAIR DO CAMPO ----------
// "blur" acontece quando o cursor sai do campo.
procedimento.addEventListener('blur', () => {
  if (procedimento.value.trim() === '') {
    mostrarErro(procedimento, 'Informe o procedimento para registrar a retirada.');
  } else {
    limparErro(procedimento);
  }
});

// ---------- 7. CONFIRMAR A RETIRADA ----------
form.addEventListener('submit', async (evento) => {
  evento.preventDefault();               // não deixa a página recarregar

  if (recursoAtual === null) {
    return;
  }
  if (!validar()) {
    return;                              // faltou campo: os erros já aparecem na tela
  }

  // Trava o botão para evitar clique duplo
  botao.disabled = true;
  botao.textContent = 'Registrando...';
  mensagem.textContent = '';

  try {
    // Envia para a API e espera a resposta (POST /api/reservas/checkout)
       const reserva = await api.registrarRetirada({
      recurso_id: recursoAtual.id,
      responsavel: responsavel.value.trim(),
      setor: equipe.value,                 
      procedimento: procedimento.value.trim(),
      observacao: observacao.value.trim(),
    });

    // Deu certo: fecha a gaveta e avisa o painel para atualizar o card
    bootstrap.Offcanvas.getOrCreateInstance(elGaveta).hide();
    avisarMovimentacao({ tipo: 'retirada', reserva });
  } catch (erro) {
    // Deu errado (ex.: 409, recurso já em uso): mostra a mensagem na gaveta
    mensagem.textContent =
      erro instanceof Error ? erro.message : 'Não foi possível registrar a retirada.';
  } finally {
    // Roda sempre: devolve o botão ao normal
    botao.disabled = false;
    botao.textContent = 'Confirmar retirada';
  }
});