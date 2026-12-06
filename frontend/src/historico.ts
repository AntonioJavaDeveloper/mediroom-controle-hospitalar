const API = "http://localhost:3000";
const POR_PAGINA = 10;

interface Recurso {
  id: number;
  nome: string;
  patrimonio: string;
}

interface Reserva {
  id: number;
  recurso_id: number;
  responsavel: string;
  procedimento?: string;
  data_retirada: string;
  data_devolucao: string | null;
}

const filtro = {
  aba: "todas",
  busca: "",
  periodo: "hoje-ontem",
  tipo: "todos",
};

let reservas: Reserva[] = [];
let recursos = new Map<number, Recurso>();
let paginaAtual = 1;
let listaFiltrada: Reserva[] = [];

const corpo = document.querySelector("#corpo-historico") as HTMLElement;
const mensagem = document.querySelector("#mensagem-historico") as HTMLElement;
const resumo = document.querySelector("#resumo-paginas") as HTMLElement;
const listaPaginas = document.querySelector("#paginas") as HTMLElement;

const campoBusca = document.querySelector("#busca") as HTMLInputElement;
const campoPeriodo = document.querySelector("#periodo") as HTMLSelectElement;
const campoTipo = document.querySelector("#tipo") as HTMLSelectElement;
const botaoLimpar = document.querySelector("#btn-limpar") as HTMLButtonElement;
const botaoExportar = document.querySelector("#btn-exportar") as HTMLButtonElement;

const abas = [
  { nome: "ativas", botao: document.querySelector("#aba-ativas") as HTMLButtonElement, contador: document.querySelector("#cont-ativas") as HTMLElement },
  { nome: "concluidas", botao: document.querySelector("#aba-concluidas") as HTMLButtonElement, contador: document.querySelector("#cont-concluidas") as HTMLElement },
  { nome: "todas", botao: document.querySelector("#aba-todas") as HTMLButtonElement, contador: document.querySelector("#cont-todas") as HTMLElement },
];

function formatarData(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR");
}

function calcularDuracao(inicio: string, fim: string | null): string {
  const fimData = fim ? new Date(fim) : new Date();
  const minutos = Math.round((fimData.getTime() - new Date(inicio).getTime()) / 60000);
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (horas > 0) {
    return horas + "h " + resto + "min";
  }
  return resto + "min";
}

function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function nomeDoRecurso(reserva: Reserva): string {
  const recurso = recursos.get(reserva.recurso_id);
  return recurso ? recurso.nome + " (" + recurso.patrimonio + ")" : "Recurso desconhecido";
}

function tipoDoRecurso(reserva: Reserva): string {
  const recurso = recursos.get(reserva.recurso_id);
  if (recurso && recurso.patrimonio.startsWith("PAT-SC")) {
    return "sala";
  }
  return "equipamento";
}

function passaNosFiltros(reserva: Reserva): boolean {
  if (filtro.busca !== "") {
    const texto = normalizar(nomeDoRecurso(reserva) + " " + reserva.responsavel);
    if (!texto.includes(normalizar(filtro.busca))) {
      return false;
    }
  }

  if (filtro.periodo === "hoje-ontem") {
    const limite = new Date();
    limite.setHours(0, 0, 0, 0);
    limite.setDate(limite.getDate() - 1);
    if (new Date(reserva.data_retirada) < limite) {
      return false;
    }
  }

  if (filtro.tipo !== "todos" && tipoDoRecurso(reserva) !== filtro.tipo) {
    return false;
  }

  return true;
}

function criarCelula(texto: string): HTMLTableCellElement {
  const td = document.createElement("td");
  td.textContent = texto;
  return td;
}

function atualizarAbas(baseFiltrada: Reserva[]): void {
  const ativas = baseFiltrada.filter((r) => r.data_devolucao === null).length;
  const concluidas = baseFiltrada.length - ativas;

  abas[0].contador.textContent = String(ativas);
  abas[1].contador.textContent = String(concluidas);
  abas[2].contador.textContent = String(baseFiltrada.length);

  for (const aba of abas) {
    const selecionada = aba.nome === filtro.aba;
    aba.botao.classList.toggle("fw-bold", selecionada);
    aba.botao.setAttribute("aria-pressed", String(selecionada));
  }
}

function desenharTabela(): void {
  corpo.textContent = "";

  const inicio = (paginaAtual - 1) * POR_PAGINA;
  const fim = inicio + POR_PAGINA;
  const daPagina = listaFiltrada.slice(inicio, fim);

  for (const reserva of daPagina) {
    const tr = document.createElement("tr");
    const devolucao = reserva.data_devolucao ? formatarData(reserva.data_devolucao) : "Em uso";

    tr.append(
      criarCelula(nomeDoRecurso(reserva)),
      criarCelula(reserva.responsavel),
      criarCelula(reserva.procedimento ?? "-"),
      criarCelula(formatarData(reserva.data_retirada)),
      criarCelula(devolucao),
      criarCelula(calcularDuracao(reserva.data_retirada, reserva.data_devolucao)),
      criarCelula("")
    );
    corpo.append(tr);
  }

  if (listaFiltrada.length === 0) {
    mensagem.textContent = "Nenhuma movimentação encontrada.";
  } else {
    mensagem.textContent = "";
  }

  const de = listaFiltrada.length === 0 ? 0 : inicio + 1;
  const ate = Math.min(fim, listaFiltrada.length);
  resumo.textContent = "Mostrando " + de + "-" + ate + " de " + listaFiltrada.length + " movimentações";
}

function desenharPaginas(): void {
  listaPaginas.textContent = "";
  const totalPaginas = Math.ceil(listaFiltrada.length / POR_PAGINA);

  for (let numero = 1; numero <= totalPaginas; numero++) {
    const li = document.createElement("li");
    li.className = "page-item";
    if (numero === paginaAtual) {
      li.classList.add("active");
    }

    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "page-link";
    botao.textContent = String(numero);
    botao.addEventListener("click", () => {
      paginaAtual = numero;
      desenharTabela();
      desenharPaginas();
    });

    li.append(botao);
    listaPaginas.append(li);
  }
}

function desenhar(): void {
  const baseFiltrada = reservas.filter(passaNosFiltros);
  atualizarAbas(baseFiltrada);

  if (filtro.aba === "ativas") {
    listaFiltrada = baseFiltrada.filter((r) => r.data_devolucao === null);
  } else if (filtro.aba === "concluidas") {
    listaFiltrada = baseFiltrada.filter((r) => r.data_devolucao !== null);
  } else {
    listaFiltrada = baseFiltrada;
  }

  desenharTabela();
  desenharPaginas();
}

function escaparCsv(valor: string): string {
  return '"' + valor.replaceAll('"', '""') + '"';
}

function dataParaNome(): string {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return ano + "-" + mes + "-" + dia;
}

function exportarCsv(): void {
  const linhas: string[][] = [
    ["Recurso", "Responsável", "Procedimento", "Retirada", "Devolução", "Duração"],
  ];

  for (const reserva of listaFiltrada) {
    linhas.push([
      nomeDoRecurso(reserva),
      reserva.responsavel,
      reserva.procedimento ?? "",
      formatarData(reserva.data_retirada),
      reserva.data_devolucao ? formatarData(reserva.data_devolucao) : "Em uso",
      calcularDuracao(reserva.data_retirada, reserva.data_devolucao),
    ]);
  }

  const texto = linhas.map((linha) => linha.map(escaparCsv).join(";")).join("\r\n");
  const arquivo = new Blob(["\uFEFF" + texto], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(arquivo);

  const link = document.createElement("a");
  link.href = url;
  link.download = "movimentacoes-" + dataParaNome() + ".csv";
  link.click();
  URL.revokeObjectURL(url);
}

function ligarEventos(): void {
  for (const aba of abas) {
    aba.botao.addEventListener("click", () => {
      filtro.aba = aba.nome;
      paginaAtual = 1;
      desenhar();
    });
  }

  campoBusca.addEventListener("input", () => {
    filtro.busca = campoBusca.value;
    paginaAtual = 1;
    desenhar();
  });

  campoPeriodo.addEventListener("change", () => {
    filtro.periodo = campoPeriodo.value;
    paginaAtual = 1;
    desenhar();
  });

  campoTipo.addEventListener("change", () => {
    filtro.tipo = campoTipo.value;
    paginaAtual = 1;
    desenhar();
  });

  botaoLimpar.addEventListener("click", () => {
    filtro.aba = "todas";
    filtro.busca = "";
    filtro.periodo = "hoje-ontem";
    filtro.tipo = "todos";
    campoBusca.value = "";
    campoPeriodo.value = "hoje-ontem";
    campoTipo.value = "todos";
    paginaAtual = 1;
    desenhar();
  });

  botaoExportar.addEventListener("click", exportarCsv);
}

async function carregar(): Promise<void> {
  mensagem.textContent = "Carregando...";

  try {
    const respRecursos = await fetch(API + "/api/recursos");
    const respReservas = await fetch(API + "/api/reservas");

    if (!respRecursos.ok || !respReservas.ok) {
      throw new Error("Falha ao buscar dados");
    }

    const listaRecursos: Recurso[] = await respRecursos.json();
    reservas = await respReservas.json();

    recursos = new Map<number, Recurso>();
    for (const recurso of listaRecursos) {
      recursos.set(recurso.id, recurso);
    }

    reservas.sort((a, b) => b.data_retirada.localeCompare(a.data_retirada));

    mensagem.textContent = "";
    desenhar();
  } catch (erro) {
    mensagem.textContent = "Não foi possível carregar o histórico.";
    console.error(erro);
  }
}

ligarEventos();
carregar();