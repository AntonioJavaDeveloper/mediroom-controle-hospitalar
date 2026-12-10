// ============================================================
// cadastro.ts — tela de Cadastrar ativo (montada dentro de #conteudo)
//
// Esta tela inicia (e o desmontar() precisa parar):
//   - requisição da lista de ativos ..... controlada por "geracao"
//   - listeners do formulário/prévia .... ficam nos elementos, que são
//     removidos do DOM pelo roteador (não precisam de removeEventListener)
//   - não usa setInterval/setTimeout nem listeners globais
// ============================================================

import * as api from "../api/api.js";
import { ErroApi } from "../api/erros.js";
import type { NovoRecurso, Recurso, TipoRecurso } from "../tipos.js";
import { pegar } from "../util/dom.js";
import { hora } from "../util/formatar.js";
import { registrarFalha, registrarSucesso } from "../util/conexao.js";
import { confirmarAcao, falha } from "../componentes/confirmacao.js";
import type { ResumoConfirmacao, ResultadoConfirmacao } from "../componentes/confirmacao.js";
import "../componentes/retirada.js"; // liga o botão "Nova retirada" da barra superior
import { TEMPLATE_CADASTRO } from "./cadastro-html.js";

type RegraPatrimonio = { prefixo: string; digitos: number; max: number; regex: RegExp };

/* O prefixo é fixo por tipo; depois dele, até 10 letras ou números. */
const REGRAS: Record<TipoRecurso, RegraPatrimonio> = {
  sala: { prefixo: "PAT-SC-", digitos: 3, max: 10, regex: /^PAT-SC-[A-Z0-9]{1,10}$/ },
  equipamento: { prefixo: "PAT-EQ-", digitos: 4, max: 10, regex: /^PAT-EQ-[A-Z0-9]{1,10}$/ },
};

// Elementos do formulário: são encontrados depois que a tela é montada
let form: HTMLFormElement;
let campoNome: HTMLInputElement;
let campoPatrimonio: HTMLInputElement;
let campoPrefixo: HTMLElement;
let radioSala: HTMLInputElement;
let botaoSugestao: HTMLButtonElement;
let textoSugestao: HTMLElement;
let mensagemGeral: HTMLElement;
let areaPrevia: HTMLElement;

let recursos: Recurso[] = [];

// Muda a cada montagem/desmontagem para descartar respostas atrasadas.
let geracao = 0;

function tipoSelecionado(): TipoRecurso {
  return radioSala.checked ? "sala" : "equipamento";
}

function regraAtual(): RegraPatrimonio {
  return REGRAS[tipoSelecionado()];
}

function codigoCompleto(): string {
  return regraAtual().prefixo + campoPatrimonio.value;
}

/* O prefixo é fixo por tipo: o usuário digita só a parte final do código. */
function aplicarTipoNoPatrimonio(): void {
  const regra = regraAtual();
  campoPrefixo.textContent = regra.prefixo;
  campoPatrimonio.maxLength = regra.max;
  campoPatrimonio.placeholder = "0".repeat(regra.digitos);
  campoPatrimonio.value = "";
  limparErro(campoPatrimonio);
  esconderSugestao();
}

function marcarErro(campo: HTMLInputElement, mensagem: string): void {
  campo.classList.add("is-invalid");
  campo.setAttribute("aria-invalid", "true");
  pegar(`#${campo.id}-erro`).textContent = mensagem;
}

function limparErro(campo: HTMLInputElement): void {
  campo.classList.remove("is-invalid");
  campo.removeAttribute("aria-invalid");
  pegar(`#${campo.id}-erro`).textContent = "";
}

function proximoCodigo(tipo: TipoRecurso): string | null {
  const { prefixo, digitos, max } = REGRAS[tipo];
  let maior = 0;
  for (const r of recursos) {
    if (!r.patrimonio.startsWith(prefixo)) continue;
    const sufixo = r.patrimonio.slice(prefixo.length);
    // Só sufixos totalmente numéricos entram na contagem sequencial.
    if (!/^\d+$/.test(sufixo)) continue;
    const numero = Number(sufixo);
    if (numero > maior) maior = numero;
  }
  const sufixo = String(maior + 1).padStart(digitos, "0");
  return sufixo.length <= max ? prefixo + sufixo : null;
}

function mostrarSugestao(): void {
  const codigo = proximoCodigo(tipoSelecionado());
  if (!codigo) {
    esconderSugestao();
    return;
  }
  textoSugestao.textContent = `Usar ${codigo}, o próximo código livre`;
  botaoSugestao.dataset.codigo = codigo;
  botaoSugestao.hidden = false;
}

function esconderSugestao(): void {
  botaoSugestao.hidden = true;
}

function mostrarDuplicado(dono: Recurso): void {
  marcarErro(
    campoPatrimonio,
    `Este código já pertence ao ${dono.nome}. Cada ativo precisa de um patrimônio único.`,
  );
  mostrarSugestao();
}

/* ---------- Pré-visualização do card ---------- */

// Esta parte é fixa (sem texto digitado pelo usuário), por isso pode usar innerHTML.
function montarPrevia(): void {
  areaPrevia.innerHTML = `
    <div class="mr-recurso-card" inert>
      <div class="mr-recurso-topo">
        <span class="mr-recurso-icone" aria-hidden="true"><i id="previa-icone" class="bi"></i></span>
        <span id="previa-badge" class="mr-badge mr-badge-dot"></span>
      </div>
      <div class="mr-recurso-identificacao">
        <h3 id="previa-nome" class="mr-recurso-nome"></h3>
        <p class="mr-recurso-meta"><span id="previa-tipo"></span> · <strong id="previa-patrimonio"></strong></p>
      </div>
      <hr class="mr-divisor">
      <div class="mr-recurso-info">
        <div id="previa-status" class="mr-info-linha">
          <i id="previa-status-icone" class="bi" aria-hidden="true"></i>
          <span id="previa-status-texto"></span>
        </div>
        <div class="mr-info-linha">
          <i class="bi bi-clock-history" aria-hidden="true"></i>
          <span>Sem movimentações ainda</span>
        </div>
      </div>
      <button type="button" id="previa-botao" class="mr-btn-acao mr-btn-primario" tabindex="-1">
        <i class="bi bi-arrow-up-right" aria-hidden="true"></i>Retirar
      </button>
    </div>`;
}

function atualizarPrevia(): void {
  const tipo = tipoSelecionado();
  const regra = REGRAS[tipo];

  pegar("#previa-icone").className = `bi ${tipo === "sala" ? "bi-door-open" : "bi-box-seam"}`;
  pegar("#previa-nome").textContent = campoNome.value.trim() || "Nome do ativo";
  pegar("#previa-tipo").textContent = tipo === "sala" ? "Sala cirúrgica" : "Equipamento";
  pegar("#previa-patrimonio").textContent =
    campoPatrimonio.value !== "" ? codigoCompleto() : regra.prefixo + "0".repeat(regra.digitos);

  const badge = pegar("#previa-badge");
  badge.className = "mr-badge mr-badge-dot mr-badge-livre";
  badge.textContent = "Disponível";

  pegar("#previa-status").className = "mr-info-linha mr-info-livre";
  pegar("#previa-status-icone").className = "bi bi-check-circle";
  pegar("#previa-status-texto").textContent = "Pronto para a primeira retirada";
}

/* ---------- Validação ---------- */

function validarNome(): boolean {
  if (campoNome.value.trim() === "") {
    marcarErro(campoNome, "Informe o nome do ativo.");
    return false;
  }
  limparErro(campoNome);
  return true;
}

function validarPatrimonio(): boolean {
  const tipo = tipoSelecionado();
  const regra = REGRAS[tipo];
  const sufixo = campoPatrimonio.value;
  esconderSugestao();

  if (sufixo === "") {
    marcarErro(campoPatrimonio, `Informe o código após ${regra.prefixo}.`);
    return false;
  }
  const codigo = regra.prefixo + sufixo;
  if (!regra.regex.test(codigo)) {
    marcarErro(campoPatrimonio, "Use até 10 letras ou números, sem espaços ou símbolos.");
    return false;
  }
  const dono = recursos.find((r) => r.patrimonio === codigo);
  if (dono) {
    mostrarDuplicado(dono);
    return false;
  }
  limparErro(campoPatrimonio);
  return true;
}

function validar(): boolean {
  const nomeOk = validarNome();
  const patrimonioOk = validarPatrimonio();
  if (!nomeOk) campoNome.focus();
  else if (!patrimonioOk) campoPatrimonio.focus();
  return nomeOk && patrimonioOk;
}

// Grava o ativo e devolve o resultado (sucesso com a hora, ou a falha)
async function cadastrar(): Promise<ResultadoConfirmacao> {
  const dados: NovoRecurso = {
    nome: campoNome.value.trim(),
    patrimonio: codigoCompleto(),
    disponivel: true,
  };

  try {
    const criado = await api.cadastrarRecurso(dados);
    // Mantém a lista local em dia (sugestão de próximo código e checagem de duplicados)
    recursos = [...recursos, criado];
    return { ok: true, hora: hora(new Date().toISOString()) };
  } catch (erro) {
    // 409 = patrimônio já cadastrado (conflito do back-end)
    if (erro instanceof ErroApi && erro.status === 409) {
      const dono = recursos.find((r) => r.patrimonio === dados.patrimonio);
      if (dono) {
        mostrarDuplicado(dono);
      } else {
        marcarErro(campoPatrimonio, erro.message);
      }

      return falha(
        "Patrimônio já cadastrado",
        `O código ${dados.patrimonio} já pertence a outro ativo. Informe outro código.`,
      );
    }

    if (erro instanceof ErroApi && erro.status === 422) {
      marcarErro(campoPatrimonio, erro.message);
      return falha("Dados recusados", erro.message);
    }

    const mensagem =
      erro instanceof ErroApi && erro.status === 0
        ? "Sem conexão com o servidor. Tente de novo."
        : erro instanceof Error
          ? erro.message
          : "Não foi possível cadastrar. Tente de novo.";

    return falha("Não foi possível cadastrar", mensagem);
  }
}

// Monta o resumo mostrado no modal de confirmação
function montarResumo(tipo: TipoRecurso): ResumoConfirmacao {
  const nome = campoNome.value.trim();
  const codigo = codigoCompleto();
  const icone = tipo === "sala" ? "bi-door-open" : "bi-box-seam";

  return {
    titulo: "Cadastrar este ativo?",
    subtitulo: "Confira os dados antes de salvar no painel.",
    icone,
    destaque: { tipo: "ativo", titulo: nome, meta: codigo, icone },
    linhas: [
      { rotulo: "Tipo", valor: tipo === "sala" ? "Sala cirúrgica" : "Equipamento" },
      { rotulo: "Código de patrimônio", valor: codigo },
      { rotulo: "Disponibilidade", valor: "Disponível para retirada" },
    ],
    aviso: "O ativo passa a aparecer no painel assim que você confirmar.",
    textoConfirmar: "Cadastrar ativo",
    sucessoTitulo: "Ativo cadastrado",
    sucessoTexto: `${nome} já aparece no painel.`,
  };
}

function enviar(evento: SubmitEvent): void {
  evento.preventDefault();
  mensagemGeral.textContent = "";

  if (!validar()) return;

  // Confirma os dados em um modal central antes de gravar
  confirmarAcao(montarResumo(tipoSelecionado()), cadastrar, {
    // Ao voltar (inclusive depois de um conflito), foca o campo com problema
    aoVoltar: () => {
      const comErro = document.querySelector<HTMLInputElement>("#nome.is-invalid, #patrimonio.is-invalid");
      (comErro ?? campoNome).focus();
    },
    // Deu certo: continua nesta página, limpa o formulário e mantém o tipo escolhido
    aoConcluir: () => {
      campoNome.value = "";
      limparErro(campoNome);
      aplicarTipoNoPatrimonio();
      atualizarPrevia();
      campoNome.focus();
    },
  });
}

// ============================================================
// MONTAR / DESMONTAR (chamados pelo roteador)
// ============================================================

// Busca a lista de ativos (para sugerir o próximo código e impedir duplicados)
async function carregarRecursos(): Promise<void> {
  const minhaGeracao = geracao;

  try {
    const lista = await api.listarRecursos();
    if (minhaGeracao !== geracao) return; // saiu da tela: descarta a resposta
    recursos = lista;
    registrarSucesso();
  } catch {
    if (minhaGeracao !== geracao) return;
    recursos = [];
    registrarFalha();
  }
}

// Liga os eventos do formulário e da pré-visualização
function ligarEventos(): void {
  campoNome.addEventListener("blur", validarNome);
  campoNome.addEventListener("input", () => {
    limparErro(campoNome);
    atualizarPrevia();
  });

  campoPatrimonio.addEventListener("blur", () => {
    if (campoPatrimonio.value !== "") validarPatrimonio();
  });
  campoPatrimonio.addEventListener("input", () => {
    const regra = regraAtual();
    const sufixo = campoPatrimonio.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, regra.max);
    if (campoPatrimonio.value !== sufixo) campoPatrimonio.value = sufixo;
    limparErro(campoPatrimonio);
    esconderSugestao();
    atualizarPrevia();
  });

  for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="tipo"]')) {
    radio.addEventListener("change", () => {
      aplicarTipoNoPatrimonio();
      atualizarPrevia();
    });
  }

  botaoSugestao.addEventListener("click", () => {
    const codigo = botaoSugestao.dataset.codigo ?? "";
    campoPatrimonio.value = codigo.slice(regraAtual().prefixo.length);
    limparErro(campoPatrimonio);
    esconderSugestao();
    atualizarPrevia();
    campoPatrimonio.focus();
  });

  form.addEventListener("submit", enviar);
}

/** Desenha a tela dentro de #conteudo e liga tudo o que ela precisa. */
export function montar(container: HTMLElement): void {
  recursos = [];
  geracao += 1;

  // O HTML da tela (que antes ficava no cadastro.html) vem deste módulo.
  container.innerHTML = TEMPLATE_CADASTRO;

  // Agora que o HTML existe, encontramos os elementos do formulário.
  form = pegar<HTMLFormElement>("#form-cadastro");
  campoNome = pegar<HTMLInputElement>("#nome");
  campoPatrimonio = pegar<HTMLInputElement>("#patrimonio");
  campoPrefixo = pegar<HTMLElement>("#patrimonio-prefixo");
  radioSala = pegar<HTMLInputElement>("#tipo-sala");
  botaoSugestao = pegar<HTMLButtonElement>("#btn-sugestao");
  textoSugestao = pegar<HTMLElement>("#btn-sugestao-texto");
  mensagemGeral = pegar<HTMLElement>("#cadastro-mensagem");
  areaPrevia = pegar<HTMLElement>("#previa");

  montarPrevia();
  aplicarTipoNoPatrimonio();
  atualizarPrevia();
  ligarEventos();

  void carregarRecursos();
}

/** Para tudo o que a tela deixou rodando. */
export function desmontar(): void {
  geracao += 1;
  recursos = [];
}