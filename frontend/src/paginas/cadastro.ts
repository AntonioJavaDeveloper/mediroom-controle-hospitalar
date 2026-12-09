import * as api from "../api/api.js";
import { ErroApi } from "../api/erros.js";
import type { NovoRecurso, Recurso, TipoRecurso } from "../tipos.js";
import { pegar } from "../util/dom.js";
import { avisar } from "../util/aviso.js";
import { montarLayout } from "../componentes/layout.js";

const REGRAS: Record<TipoRecurso, { prefixo: string; digitos: number; regex: RegExp }> = {
  sala: { prefixo: "PAT-SC-", digitos: 3, regex: /^PAT-SC-\d{3}$/ },
  equipamento: { prefixo: "PAT-EQ-", digitos: 4, regex: /^PAT-EQ-\d{4}$/ },
};

const form = pegar<HTMLFormElement>("#form-cadastro");
const campoNome = pegar<HTMLInputElement>("#nome");
const campoPatrimonio = pegar<HTMLInputElement>("#patrimonio");
const campoDisponivel = pegar<HTMLInputElement>("#disponivel");
const radioSala = pegar<HTMLInputElement>("#tipo-sala");
const botaoSugestao = pegar<HTMLButtonElement>("#btn-sugestao");
const botaoCadastrar = pegar<HTMLButtonElement>("#btn-cadastrar");
const mensagemGeral = pegar<HTMLElement>("#cadastro-mensagem");

let recursos: Recurso[] = [];

function tipoSelecionado(): TipoRecurso {
  return radioSala.checked ? "sala" : "equipamento";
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

function proximoCodigo(tipo: TipoRecurso): string {
  const { prefixo, digitos } = REGRAS[tipo];
  let maior = 0;
  for (const r of recursos) {
    if (!r.patrimonio.startsWith(prefixo)) continue;
    const numero = Number.parseInt(r.patrimonio.slice(prefixo.length), 10);
    if (!Number.isNaN(numero) && numero > maior) maior = numero;
  }
  return prefixo + String(maior + 1).padStart(digitos, "0");
}

function mostrarSugestao(): void {
  const codigo = proximoCodigo(tipoSelecionado());
  botaoSugestao.textContent = `Usar ${codigo}, o próximo código livre`;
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
  const codigo = campoPatrimonio.value.trim().toUpperCase();
  esconderSugestao();

  if (codigo === "") {
    marcarErro(campoPatrimonio, "Informe o código de patrimônio.");
    return false;
  }
  if (!regra.regex.test(codigo)) {
    const exemplo = regra.prefixo + "0".repeat(regra.digitos);
    marcarErro(campoPatrimonio, `Use o padrão ${exemplo} para ${tipo === "sala" ? "salas" : "equipamentos"}.`);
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

async function enviar(evento: SubmitEvent): Promise<void> {
  evento.preventDefault();
  mensagemGeral.textContent = "";
  if (!validar()) return;

  const dados: NovoRecurso = {
    nome: campoNome.value.trim(),
    patrimonio: campoPatrimonio.value.trim().toUpperCase(),
    disponivel: campoDisponivel.checked,
  };

  const textoOriginal = botaoCadastrar.textContent;
  botaoCadastrar.disabled = true;
  botaoCadastrar.textContent = "Cadastrando...";

  try {
    const criado = await api.cadastrarRecurso(dados);
    avisar(`${criado.nome} cadastrado com sucesso.`, "sucesso");
    window.setTimeout(() => {
      window.location.href = "index.html";
    }, 1200);
  } catch (erro) {
    botaoCadastrar.disabled = false;
    botaoCadastrar.textContent = textoOriginal;
    if (erro instanceof ErroApi && erro.status === 409 && erro.dados) {
      mostrarDuplicado(erro.dados as Recurso);
      campoPatrimonio.focus();
    } else if (erro instanceof ErroApi) {
      mensagemGeral.textContent = erro.message;
    } else {
      mensagemGeral.textContent = "Não foi possível cadastrar. Tente de novo.";
    }
  }
}

async function iniciar(): Promise<void> {
  montarLayout("cadastro");

  try {
    recursos = await api.listarRecursos();
  } catch {
    recursos = [];
  }

  campoNome.addEventListener("blur", validarNome);
  campoNome.addEventListener("input", () => limparErro(campoNome));

  campoPatrimonio.addEventListener("blur", () => {
    if (campoPatrimonio.value.trim() !== "") validarPatrimonio();
  });
  campoPatrimonio.addEventListener("input", () => {
    limparErro(campoPatrimonio);
    esconderSugestao();
  });

  for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="tipo"]')) {
    radio.addEventListener("change", () => {
      if (campoPatrimonio.value.trim() !== "") validarPatrimonio();
    });
  }

  botaoSugestao.addEventListener("click", () => {
    campoPatrimonio.value = botaoSugestao.dataset.codigo ?? "";
    limparErro(campoPatrimonio);
    esconderSugestao();
    campoPatrimonio.focus();
  });

  form.addEventListener("submit", (e) => void enviar(e));
}

void iniciar();