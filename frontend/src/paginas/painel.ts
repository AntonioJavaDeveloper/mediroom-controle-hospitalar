
import { listarRecursos, listarReservas } from '../api/api.js';
import { pegar } from '../util/dom.js';
import { criarCard } from '../componentes/card-recurso.js';
import { montarLayout } from '../componentes/layout.js';
import { aoMovimentar } from '../util/eventos.js';
import { tipoDoRecurso } from '../tipos.js';
import type { Recurso, Reserva } from '../tipos.js';

// Tipos dos filtros
type FiltroTipo = 'todos' | 'sala' | 'equipamento';
type FiltroStatus = 'todos' | 'livre' | 'uso';

// Dados carregados da API
let recursosCarregados: Recurso[] = [];
let reservasCarregadas: Reserva[] = [];

// Estado dos filtros
const filtro = {
  tipo: 'todos' as FiltroTipo,
  status: 'todos' as FiltroStatus,
  busca: '',
};

// Controle dos estados de carregamento
let primeiroCarregamento = true;
let carregando = false;

// Normaliza texto para pesquisa
function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

// Formata a data local como YYYY-MM-DD
function dataLocal(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');

  return `${ano}-${mes}-${dia}`;
}

// Verifica se uma data pertence ao dia atual
function ehHoje(valor: string | null): boolean {
  if (!valor) return false;

  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) return false;

  return dataLocal(data) === dataLocal(new Date());
}

// Exibe os seis cards de skeleton
function mostrarSkeleton(): void {
  const grade = pegar<HTMLDivElement>('#grade-recursos');

  const skeleton = Array.from({ length: 6 }, () => `
    <div class="col-12 col-md-6 col-xl-4">
      <article class="card mr-skeleton-card" aria-hidden="true">
        <div class="card-body">
          <div class="mr-skeleton mr-skeleton-icone"></div>
          <div class="mr-skeleton mr-skeleton-titulo"></div>
          <div class="mr-skeleton mr-skeleton-texto"></div>
          <div class="mr-skeleton mr-skeleton-detalhe"></div>
          <div class="mr-skeleton mr-skeleton-botao"></div>
        </div>
      </article>
    </div>
  `).join('');

  grade.innerHTML = skeleton;
}

// Exibe o estado vazio
function mostrarEstadoVazio(): void {
  const grade = pegar<HTMLDivElement>('#grade-recursos');

  const mensagem = document.createElement('div');
  mensagem.className = 'col-12';

  const conteudo = document.createElement('div');
  conteudo.className = 'mr-estado-vazio text-center';

  const icone = document.createElement('i');
  icone.className = 'bi bi-search';
  icone.setAttribute('aria-hidden', 'true');

  const titulo = document.createElement('h3');
  titulo.className = 'h5 mt-3';
  titulo.textContent = 'Nenhum recurso encontrado';

  const descricao = document.createElement('p');
  descricao.className = 'text-muted';

  descricao.textContent = filtro.busca
    ? `Não encontramos recursos para "${filtro.busca}". Tente outro termo ou ajuste os filtros.`
    : 'Nenhum recurso corresponde aos filtros selecionados. Experimente ajustar sua busca.';

  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'btn btn-outline-primary';
  botao.textContent = 'Limpar busca e filtros';

  botao.addEventListener('click', () => {
    filtro.tipo = 'todos';
    filtro.status = 'todos';
    filtro.busca = '';

    const campoBusca = pegar<HTMLInputElement>('.mr-busca');
    campoBusca.value = '';

    atualizarBotoes('[data-filtro-tipo]', 'todos');
    atualizarBotoes('[data-filtro-status]', 'todos');

    desenhar();
  });

  conteudo.append(icone, titulo, descricao, botao);
  mensagem.append(conteudo);
  grade.replaceChildren(mensagem);
}

// Exibe o estado de erro
function mostrarErro(): void {
  const grade = pegar<HTMLDivElement>('#grade-recursos');

  const coluna = document.createElement('div');
  coluna.className = 'col-12';

  const alerta = document.createElement('div');
  alerta.className = 'alert alert-danger mr-estado-erro';
  alerta.setAttribute('role', 'alert');

  const icone = document.createElement('i');
  icone.className = 'bi bi-exclamation-triangle';
  icone.setAttribute('aria-hidden', 'true');

  const titulo = document.createElement('strong');
  titulo.textContent = 'Não foi possível carregar os recursos.';

  const descricao = document.createElement('p');
  descricao.textContent = 'Verifique sua conexão e tente novamente.';

  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'btn btn-outline-danger btn-sm';
  botao.textContent = 'Tentar novamente';

  botao.addEventListener('click', () => {
    void carregar();
  });

  alerta.append(icone, titulo, descricao, botao);
  coluna.append(alerta);
  grade.replaceChildren(coluna);
}

// Calcula e atualiza os indicadores
function atualizarIndicadores(): void {
  const salas = recursosCarregados.filter(
    (recurso) => tipoDoRecurso(recurso) === 'sala'
  );

  const equipamentos = recursosCarregados.filter(
    (recurso) => tipoDoRecurso(recurso) === 'equipamento'
  );

  const salasLivres = salas.filter(
    (recurso) => recurso.disponivel
  ).length;

  const equipamentosDisponiveis = equipamentos.filter(
    (recurso) => recurso.disponivel
  ).length;

  const emUso = recursosCarregados.filter(
    (recurso) => !recurso.disponivel
  ).length;

  const devolucoesHoje = reservasCarregadas.filter(
    (reserva) => ehHoje(reserva.data_devolucao)
  ).length;

  pegar('#kpi-salas-livres').textContent =
    `${salasLivres}/${salas.length}`;

  pegar('#kpi-equipamentos').textContent =
    `${equipamentosDisponiveis}/${equipamentos.length}`;

  pegar('#kpi-em-uso').textContent = String(emUso);

  pegar('#kpi-devolucoes').textContent =
    String(devolucoesHoje);

  const progressoSalas = salas.length > 0
    ? (salasLivres / salas.length) * 100
    : 0;

  const progressoEquipamentos = equipamentos.length > 0
    ? (equipamentosDisponiveis / equipamentos.length) * 100
    : 0;

  const barraSalas = pegar<HTMLElement>('#progresso-salas');
  const barraEquipamentos = pegar<HTMLElement>(
    '#progresso-equipamentos'
  );

  barraSalas.style.width = `${progressoSalas}%`;
  barraEquipamentos.style.width = `${progressoEquipamentos}%`;

  barraSalas.setAttribute('aria-valuenow', String(progressoSalas));
  barraEquipamentos.setAttribute(
    'aria-valuenow',
    String(progressoEquipamentos)
  );

  barraSalas.setAttribute('aria-valuemin', '0');
  barraSalas.setAttribute('aria-valuemax', '100');

  barraEquipamentos.setAttribute('aria-valuemin', '0');
  barraEquipamentos.setAttribute('aria-valuemax', '100');
}

// Aplica os filtros e atualiza a grade
function desenhar(): void {
  const grade = pegar<HTMLDivElement>('#grade-recursos');

  const reservasAtivas = new Map(
    reservasCarregadas
      .filter((reserva) => reserva.data_devolucao === null)
      .map((reserva) => [reserva.recurso_id, reserva])
  );

  const filtrados = recursosCarregados.filter((recurso) => {
    const tipo = tipoDoRecurso(recurso);

    const correspondeTipo =
      filtro.tipo === 'todos' || tipo === filtro.tipo;

    const correspondeStatus =
      filtro.status === 'todos' ||
      (filtro.status === 'livre' && recurso.disponivel) ||
      (filtro.status === 'uso' && !recurso.disponivel);

    const responsavel =
      reservasAtivas.get(recurso.id)?.responsavel ?? '';

    const textoPesquisa = normalizar(
      `${recurso.nome} ${recurso.patrimonio} ${responsavel}`
    );

    const correspondeBusca =
      textoPesquisa.includes(normalizar(filtro.busca));

    return (
      correspondeTipo &&
      correspondeStatus &&
      correspondeBusca
    );
  });

  if (filtrados.length === 0) {
    mostrarEstadoVazio();
    return;
  }

  const cards = filtrados.map((recurso) => {
    const reserva = reservasAtivas.get(recurso.id);
    return criarCard(recurso, reserva);
  });

  grade.replaceChildren(...cards);
}

// Atualiza os dados e os indicadores
async function carregar(): Promise<void> {
  if (carregando) return;

  carregando = true;

  if (primeiroCarregamento) {
    mostrarSkeleton();
  }

  try {
    const [recursos, reservas] = await Promise.all([
      listarRecursos(),
      listarReservas(),
    ]);

    recursosCarregados = recursos;
    reservasCarregadas = reservas;

    atualizarIndicadores();
    desenhar();

  } catch (erro) {
    console.error('Erro ao carregar painel:', erro);
    mostrarErro();

  } finally {
    primeiroCarregamento = false;
    carregando = false;
  }
}

// Atualiza a aparência dos botões de filtro
function atualizarBotoes(
  seletor: string,
  valorSelecionado: string
): void {
  const botoes = document.querySelectorAll<HTMLButtonElement>(
    seletor
  );

  botoes.forEach((botao) => {
    const selecionado =
      botao.dataset.filtroTipo === valorSelecionado ||
      botao.dataset.filtroStatus === valorSelecionado;

    botao.classList.toggle('btn-primary', selecionado);
    botao.classList.toggle('btn-outline-secondary', !selecionado);

    botao.setAttribute('aria-pressed', String(selecionado));
  });
}

// Configura os filtros por tipo
function configurarFiltroTipo(): void {
  const botoes = document.querySelectorAll<HTMLButtonElement>(
    '[data-filtro-tipo]'
  );

  botoes.forEach((botao) => {
    botao.addEventListener('click', () => {
      const valor = botao.dataset.filtroTipo as FiltroTipo;

      filtro.tipo = valor;

      atualizarBotoes('[data-filtro-tipo]', valor);
      desenhar();
    });
  });
}

// Configura os filtros por disponibilidade
function configurarFiltroStatus(): void {
  const botoes = document.querySelectorAll<HTMLButtonElement>(
    '[data-filtro-status]'
  );

  botoes.forEach((botao) => {
    botao.addEventListener('click', () => {
      const valor = botao.dataset.filtroStatus as FiltroStatus;

      filtro.status = valor;

      atualizarBotoes('[data-filtro-status]', valor);
      desenhar();
    });
  });
}

// Configura a busca da barra superior
function configurarBusca(): void {
  const campoBusca = pegar<HTMLInputElement>('.mr-busca');

  campoBusca.addEventListener('input', () => {
    filtro.busca = campoBusca.value;
    desenhar();
  });
}

// Monta o layout
montarLayout('painel');

// Configura os controles
configurarFiltroTipo();
configurarFiltroStatus();
configurarBusca();

// Carrega o painel ao abrir a página
void carregar();

// Destaca o card movimentado
function destacarCard(recursoId: number): void {
  const grade = pegar<HTMLDivElement>('#grade-recursos');

  const card = grade.querySelector<HTMLElement>(
    `[data-id="${recursoId}"]`
  );

  if (!card) return;

  card.classList.add('mr-destaque');

  window.setTimeout(() => {
    card.classList.remove('mr-destaque');
  }, 2000);
}

// Atualiza o painel após uma movimentação
aoMovimentar((mov) => {
  void carregar().then(() => {
    destacarCard(mov.reserva.recurso_id);
  });
});
