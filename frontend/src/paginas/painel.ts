// ============================================================
// painel.ts — tela de Painel (montada dentro de #conteudo)
//
// Esta tela inicia (e o desmontar() precisa parar):
//   - polling com setInterval ............ intervaloPolling
//   - listener "visibilitychange" ........ aoTrocarVisibilidade
//   - listener "keydown" (atalho "/") .... aoPressionarTecla
//   - listener "input" na busca do topo .. aoDigitarBusca
//   - inscrição em movimentações ......... cancelarMovimentacao
//   - setTimeout do destaque do card ..... timerDestaque
//   - requisições em andamento ........... controladas por "geracao"
// ============================================================

import { listarRecursos, listarReservas } from '../api/api.js';
import { obterSessao } from '../util/sessao.js';
import { pegar } from '../util/dom.js';
import { registrarFalha, registrarSucesso } from '../util/conexao.js';
import { criarCard } from '../componentes/card-recurso.js';
import { aoMovimentar } from '../util/eventos.js';
import { tipoDoRecurso } from '../tipos.js';
import { hora } from '../util/formatar.js';
import { TEMPLATE_PAINEL } from './painel-html.js';
import type { Recurso, Reserva } from '../tipos.js';

// Tipos dos filtros
type FiltroTipo = 'todos' | 'sala' | 'equipamento';
type FiltroStatus = 'todos' | 'livre' | 'uso';
type Ordem = 'padrao' | 'nome' | 'patrimonio';

// De quanto em quanto tempo o painel busca dados novos (polling).
// É só mudar este número para acelerar ou desacelerar a atualização.
const POLLING_INTERVAL_MS = 15000; // 15 segundos

// Dados carregados da API
let recursosCarregados: Recurso[] = [];
let reservasCarregadas: Reserva[] = [];

// Estado dos filtros
const filtro = {
  tipo: 'todos' as FiltroTipo,
  status: 'todos' as FiltroStatus,
  busca: '',
  ordem: 'padrao' as Ordem,
};

// Controle dos estados de carregamento
let primeiroCarregamento = true;
let carregando = false;

// Controle do polling: guarda o intervalo atual
let intervaloPolling: number | null = null;

// Fica true enquanto esta tela está montada. Serve para descartar respostas
// da API que chegam depois que o usuário já saiu do painel.
let ativo = false;

// Muda a cada montagem/desmontagem. Uma resposta de API só pode desenhar se
// a geração dela ainda for a atual (evita "dado velho" ao voltar rápido).
let geracao = 0;

// Função que cancela a inscrição no evento de movimentações (retirada/devolução)
let cancelarMovimentacao: (() => void) | null = null;

// Timer do destaque verde que aparece no card logo após uma movimentação
let timerDestaque: number | null = null;

// "Impressão digital" dos últimos dados recebidos (evita redesenhar sem mudança)
let assinaturaDados = '';

// Paginação da grade: 9 cards por página (3 colunas x 3 linhas no desktop)
const POR_PAGINA = 9;
let paginaAtual = 1;

// Campo de busca da barra superior (ele existe fora da tela do painel:
// é o mesmo input em todas as telas). Guardamos a referência para
// conseguir remover o listener ao desmontar.
let campoBusca: HTMLInputElement | null = null;

// Elementos da paginação: são encontrados depois que a tela é montada
let navPaginacao: HTMLElement;
let listaPaginacao: HTMLUListElement;
let textoPaginacao: HTMLElement;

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

function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function plural(n: number, singular: string, pluralTexto: string): string {
  return `${n} ${n === 1 ? singular : pluralTexto}`;
}

// Cabeçalho da página: saudação, dia e unidade
function montarCabecalho(): void {
  const usuario = obterSessao();

  if (!usuario) {
    window.location.href = 'login.html';
    return;
  }

  const primeiroNome = usuario.nome.split(' ')[0] ?? usuario.nome;
  const agora = new Date();

  const periodo = agora.getHours() < 12
    ? 'Bom dia'
    : agora.getHours() < 18
      ? 'Boa tarde'
      : 'Boa noite';

  pegar('#saudacao').textContent = `${periodo}, ${primeiroNome}`;

  const formato = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  pegar('#data-pagina').textContent =
    `${capitalizar(formato.format(agora))} · Centro Cirúrgico, Bloco A`;
}

// Exibe os seis cards de skeleton
function mostrarSkeleton(): void {
  desenharPaginacao(0, 0);

  const grade = pegar<HTMLDivElement>('#grade-recursos');

  const skeleton = Array.from({ length: 6 }, () => `
    <div class="col-12 col-md-6 col-xl-4">
      <article class="mr-recurso-card mr-skeleton-card" aria-hidden="true">
        <div class="mr-recurso-topo">
          <div class="mr-skeleton mr-skeleton-icone"></div>
          <div class="mr-skeleton mr-skeleton-badge"></div>
        </div>
        <div class="mr-skeleton mr-skeleton-titulo"></div>
        <div class="mr-skeleton mr-skeleton-texto"></div>
        <div class="mr-skeleton mr-skeleton-detalhe"></div>
        <div class="mr-skeleton mr-skeleton-botao"></div>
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

  titulo.textContent = filtro.busca
    ? `Nenhum recurso encontrado para “${filtro.busca}”`
    : 'Nenhum recurso encontrado';

  const descricao = document.createElement('p');
  descricao.className = 'text-muted';

  descricao.textContent = filtro.busca
    ? 'Confira a grafia, tente um termo mais curto ou busque pelo código de patrimônio (ex.: PAT-EQ-0142).'
    : 'Ajuste os filtros para encontrar o recurso que você procura.';

  const acoes = document.createElement('div');
  acoes.className = 'mr-estado-acoes';

  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'mr-btn-acao mr-btn-secundario mr-btn-pequeno';

  const iconeLimpar = document.createElement('i');
  iconeLimpar.className = 'bi bi-x-lg';
  iconeLimpar.setAttribute('aria-hidden', 'true');

  const textoLimpar = document.createElement('span');
  textoLimpar.textContent = 'Limpar busca';

  botao.append(iconeLimpar, textoLimpar);

  const link = document.createElement('a');
  link.href = '#/cadastro';
  link.className = 'mr-link-acao';

  const iconeCadastro = document.createElement('i');
  iconeCadastro.className = 'bi bi-plus-lg';
  iconeCadastro.setAttribute('aria-hidden', 'true');

  const textoCadastro = document.createElement('span');
  textoCadastro.textContent = 'Cadastrar novo ativo';

  link.append(iconeCadastro, textoCadastro);

  botao.addEventListener('click', () => {
    filtro.tipo = 'todos';
    filtro.status = 'todos';
    filtro.busca = '';
    paginaAtual = 1;

    const busca = pegar<HTMLInputElement>('.mr-busca');
    busca.value = '';

    atualizarBotoes();
    desenhar();
  });

  acoes.append(botao, link);
  conteudo.append(icone, titulo, descricao, acoes);
  mensagem.append(conteudo);
  grade.replaceChildren(mensagem);
}

// Exibe o estado de erro
function mostrarErro(): void {
  desenharPaginacao(0, 0);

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

  const salasEmUso = salas.length - salasLivres;
  const equipamentosEmUso = equipamentos.length - equipamentosDisponiveis;
  const emUso = salasEmUso + equipamentosEmUso;

  const devolucoesHoje = reservasCarregadas.filter(
    (reserva) => ehHoje(reserva.data_devolucao)
  );

  const ultimaDevolucao = devolucoesHoje
    .map((reserva) => reserva.data_devolucao)
    .filter((valor): valor is string => valor !== null)
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0];

  pegar('#kpi-salas-livres').textContent = String(salasLivres);
  pegar('#kpi-salas-total').textContent = String(salas.length);
  pegar('#kpi-salas-sub').textContent = `${salasEmUso} em uso no momento`;

  pegar('#kpi-equipamentos').textContent = String(equipamentosDisponiveis);
  pegar('#kpi-equipamentos-total').textContent = String(equipamentos.length);
  pegar('#kpi-equipamentos-sub').textContent = 'Prontos para retirada';

  pegar('#kpi-em-uso').textContent = String(emUso);
  pegar('#kpi-em-uso-sub').textContent =
    `${plural(equipamentosEmUso, 'equipamento', 'equipamentos')} · ` +
    plural(salasEmUso, 'sala', 'salas');

  pegar('#kpi-devolucoes').textContent = String(devolucoesHoje.length);
  pegar('#kpi-devolucoes-sub').textContent = ultimaDevolucao
    ? `Última às ${hora(ultimaDevolucao)}`
    : 'Nenhuma devolução hoje';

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

  barraSalas.parentElement?.setAttribute(
    'aria-valuenow',
    String(Math.round(progressoSalas))
  );

  barraEquipamentos.parentElement?.setAttribute(
    'aria-valuenow',
    String(Math.round(progressoEquipamentos))
  );
}

function responsavelAtivo(recursoId: string): string {
  return reservasCarregadas.find(
    (reserva) =>
      reserva.recurso_id === recursoId &&
      reserva.data_devolucao === null
  )?.responsavel ?? '';
}

function combinaTipo(recurso: Recurso, tipo: FiltroTipo): boolean {
  return tipo === 'todos' || tipoDoRecurso(recurso) === tipo;
}

function combinaStatus(recurso: Recurso, status: FiltroStatus): boolean {
  return (
    status === 'todos' ||
    (status === 'livre' && recurso.disponivel) ||
    (status === 'uso' && !recurso.disponivel)
  );
}

function combinaBusca(recurso: Recurso): boolean {
  const termo = normalizar(filtro.busca);

  if (!termo) return true;

  const texto = normalizar(
    `${recurso.nome} ${recurso.patrimonio} ${responsavelAtivo(recurso.id)}`
  );

  return texto.includes(termo);
}

// Atualiza os números das abas e dos chips
function atualizarContadores(): void {
  const porBusca = recursosCarregados.filter(combinaBusca);

  const porBuscaStatus = porBusca.filter(
    (recurso) => combinaStatus(recurso, filtro.status)
  );

  const porBuscaTipo = porBusca.filter(
    (recurso) => combinaTipo(recurso, filtro.tipo)
  );

  const tipos: FiltroTipo[] = ['todos', 'sala', 'equipamento'];

  tipos.forEach((tipo) => {
    const elemento = document.querySelector<HTMLElement>(
      `[data-contagem-tipo="${tipo}"]`
    );

    if (!elemento) return;

    elemento.textContent = String(
      porBuscaStatus.filter((recurso) => combinaTipo(recurso, tipo)).length
    );
  });

  const livres = porBuscaTipo.filter(
    (recurso) => recurso.disponivel
  ).length;

  const emUso = porBuscaTipo.length - livres;

  const contagemLivre = document.querySelector<HTMLElement>(
    '[data-contagem-status="livre"]'
  );

  const contagemUso = document.querySelector<HTMLElement>(
    '[data-contagem-status="uso"]'
  );

  if (contagemLivre) contagemLivre.textContent = String(livres);
  if (contagemUso) contagemUso.textContent = String(emUso);
}

// Atualiza a aparência dos filtros
function atualizarBotoes(): void {
  document.querySelectorAll<HTMLButtonElement>(
    '[data-filtro-tipo]'
  ).forEach((botao) => {
    const ativo = botao.dataset.filtroTipo === filtro.tipo;

    botao.classList.toggle('ativo', ativo);
    botao.setAttribute('aria-pressed', String(ativo));
  });

  document.querySelectorAll<HTMLButtonElement>(
    '[data-filtro-status]'
  ).forEach((botao) => {
    const ativo = botao.dataset.filtroStatus === filtro.status;

    botao.classList.toggle('ativo', ativo);
    botao.setAttribute('aria-pressed', String(ativo));
  });
}

// Troca de página, mantendo o foco dentro da paginação e voltando ao topo da grade
function irParaPagina(destino: number): void {
  paginaAtual = destino;
  desenhar();

  const grade = pegar<HTMLDivElement>('#grade-recursos');
  grade.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // O botão clicado é recriado junto com a paginação; o foco vai para a
  // grade, que fica visível no topo. preventScroll mantém a rolagem suave.
  grade.focus({ preventScroll: true });
}

// Desenha "Mostrando X–Y de Z" e os botões de página
function desenharPaginacao(total: number, inicio: number): void {
  listaPaginacao.replaceChildren();

  if (total === 0) {
    navPaginacao.hidden = true;
    textoPaginacao.textContent = '';
    return;
  }

  navPaginacao.hidden = false;

  const totalPaginas = Math.ceil(total / POR_PAGINA);
  const de = inicio + 1;
  const ate = Math.min(inicio + POR_PAGINA, total);

  textoPaginacao.textContent =
    `Mostrando ${de}–${ate} de ${total} ${total === 1 ? 'recurso' : 'recursos'}`;

  // Com uma página só, o texto informa o total e os botões não aparecem.
  if (totalPaginas < 2) {
    return;
  }

  const adicionarBotao = (
    rotulo: string,
    destino: number,
    desabilitado: boolean,
    ariaLabel: string
  ): void => {
    const item = document.createElement('li');
    item.className = `page-item${desabilitado ? ' disabled' : ''}`;

    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'page-link';
    botao.textContent = rotulo;
    botao.setAttribute('aria-label', ariaLabel);
    botao.setAttribute('aria-controls', 'grade-recursos');
    botao.disabled = desabilitado;
    botao.addEventListener('click', () => irParaPagina(destino));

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
    botao.setAttribute('aria-controls', 'grade-recursos');

    if (numero === paginaAtual) {
      botao.setAttribute('aria-current', 'page');
    }

    botao.addEventListener('click', () => irParaPagina(numero));

    item.append(botao);
    listaPaginacao.append(item);
  }

  adicionarBotao('›', paginaAtual + 1, paginaAtual === totalPaginas, 'Próxima página');
}

// Aplica os filtros e atualiza a grade
function desenhar(): void {
  const grade = pegar<HTMLDivElement>('#grade-recursos');

  atualizarContadores();

  const reservasAtivas = new Map<string, Reserva>();
  const historicos = new Map<string, Reserva[]>();

  reservasCarregadas.forEach((reserva) => {
    const lista = historicos.get(reserva.recurso_id) ?? [];
    lista.push(reserva);
    historicos.set(reserva.recurso_id, lista);

    if (reserva.data_devolucao === null) {
      reservasAtivas.set(reserva.recurso_id, reserva);
    }
  });

  const filtrados = recursosCarregados.filter(
    (recurso) =>
      combinaTipo(recurso, filtro.tipo) &&
      combinaStatus(recurso, filtro.status) &&
      combinaBusca(recurso)
  );

  if (filtrados.length === 0) {
    paginaAtual = 1;
    mostrarEstadoVazio();
    desenharPaginacao(0, 0);
    return;
  }

  const ordenados = [...filtrados];

  if (filtro.ordem === 'nome') {
    ordenados.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  } else if (filtro.ordem === 'patrimonio') {
    ordenados.sort((a, b) =>
      a.patrimonio.localeCompare(b.patrimonio, 'pt-BR')
    );
  }

  const total = ordenados.length;
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));

  // Se um filtro ou uma atualização diminuiu a lista, a página atual é ajustada.
  paginaAtual = Math.min(Math.max(paginaAtual, 1), totalPaginas);

  const inicio = (paginaAtual - 1) * POR_PAGINA;
  const visiveis = ordenados.slice(inicio, inicio + POR_PAGINA);

  const cards = visiveis.map((recurso) => {
    const historico = historicos.get(recurso.id) ?? [];

    const concluidas = historico.filter(
      (reserva): reserva is Reserva & { data_devolucao: string } =>
        reserva.data_devolucao !== null
    );

    const ultima = concluidas.sort(
      (a, b) =>
        new Date(b.data_devolucao).getTime() -
        new Date(a.data_devolucao).getTime()
    )[0];

    return criarCard(recurso, reservasAtivas.get(recurso.id), ultima);
  });

  grade.replaceChildren(...cards);
  desenharPaginacao(total, inicio);
}

interface EventoAtividade {
  tipo: 'retirada' | 'devolucao';
  quando: string;
  reserva: Reserva;
}

// Desenha a lista de atividade recente
function desenharAtividade(): void {
  const lista = pegar<HTMLDivElement>('#lista-atividade');

  const recursosPorId = new Map<string, Recurso>();
  recursosCarregados.forEach((recurso) => {
    recursosPorId.set(recurso.id, recurso);
  });

  const eventos: EventoAtividade[] = [];

  reservasCarregadas.forEach((reserva) => {
    if (reserva.data_devolucao) {
      eventos.push({
        tipo: 'devolucao',
        quando: reserva.data_devolucao,
        reserva,
      });
    } else {
      eventos.push({
        tipo: 'retirada',
        quando: reserva.data_retirada,
        reserva,
      });
    }
  });

  eventos.sort(
    (a, b) => new Date(b.quando).getTime() - new Date(a.quando).getTime()
  );

  const visiveis = eventos.slice(0, 6);

  if (visiveis.length === 0) {
    const vazio = document.createElement('p');
    vazio.className = 'mr-atividade-vazia';
    vazio.textContent = 'Nenhuma movimentação recente.';
    lista.replaceChildren(vazio);
    return;
  }

  const fragmento = document.createDocumentFragment();

  visiveis.forEach((evento) => {
    const recurso = recursosPorId.get(evento.reserva.recurso_id);
    if (!recurso) return;

    const sala = tipoDoRecurso(recurso) === 'sala';

    const item = document.createElement('div');
    item.className = 'mr-atividade-item';

    const tile = document.createElement('span');
    tile.className = `mr-atividade-icone ${
      evento.tipo === 'retirada' ? 'saida' : 'entrada'
    }`;

    const icone = document.createElement('i');
    icone.className = evento.tipo === 'retirada'
      ? 'bi bi-arrow-up-right'
      : 'bi bi-arrow-counterclockwise';
    icone.setAttribute('aria-hidden', 'true');
    tile.append(icone);

    const texto = document.createElement('div');
    texto.className = 'mr-atividade-texto';

    const nome = document.createElement('strong');
    nome.textContent = recurso.nome;

    const quem = document.createElement('span');
    const verbo = evento.tipo === 'retirada'
      ? (sala ? 'Reservada' : 'Retirado')
      : (sala ? 'Liberada' : 'Devolvido');
    quem.textContent = `${verbo} por ${evento.reserva.responsavel}`;

    texto.append(nome, quem);

    const horario = document.createElement('time');
    horario.dateTime = evento.quando;
    horario.textContent = hora(evento.quando);

    item.append(tile, texto, horario);
    fragmento.append(item);
  });

  lista.replaceChildren(fragmento);
}

function atualizarMenu(): void {
  const ativas = reservasCarregadas.filter(
    (reserva) => reserva.data_devolucao === null
  ).length;

  pegar('#contador-movimentacoes').textContent = String(ativas);
}

// Selo do topo: o estado vive em util/conexao.ts, compartilhado entre as páginas

// Atualiza os dados e os indicadores
async function carregar(): Promise<void> {
  // Se a busca anterior ainda não terminou, pula este ciclo
  // (nunca roda duas requisições ao mesmo tempo).
  if (carregando) return;

  carregando = true;

  // Guarda a geração desta carga para reconhecer respostas de telas antigas.
  const minhaGeracao = geracao;

  if (primeiroCarregamento) {
    mostrarSkeleton();
    pegar('#grade-recursos').setAttribute('aria-busy', 'true');
  }

  try {
    const [recursos, reservas] = await Promise.all([
      listarRecursos(),
      listarReservas(),
    ]);

    // Se o usuário já saiu do painel, descarta esta resposta atrasada.
    if (minhaGeracao !== geracao) return;

    // Deu certo: volta o selo verde "Ao vivo".
    registrarSucesso();

    // Compara os dados novos com os anteriores: se nada mudou,
    // não redesenha (evita o "pisca-pisca" da tela).
    const assinatura = JSON.stringify([recursos, reservas]);

    if (assinatura !== assinaturaDados) {
      assinaturaDados = assinatura;
      recursosCarregados = recursos;
      reservasCarregadas = reservas;

      atualizarIndicadores();
      desenhar();
      desenharAtividade();
      atualizarMenu();
    }

  } catch (erro) {
    if (minhaGeracao !== geracao) return;

    console.error('Erro ao carregar painel:', erro);

    // Só mostra "Reconectando..." depois de 2 falhas seguidas,
    // para não piscar por causa de uma falha isolada.
    registrarFalha();

    // Os dados que já estão na tela continuam lá; o alerta de erro
    // só aparece se ainda não temos nada carregado.
    if (assinaturaDados === '') mostrarErro();

  } finally {
    if (minhaGeracao === geracao) {
      primeiroCarregamento = false;
      carregando = false;
      pegar('#grade-recursos').removeAttribute('aria-busy');
    }
  }
}

// Liga o polling (sempre um intervalo só, nunca duplicado)
function iniciarPolling(): void {
  pararPolling();

  intervaloPolling = window.setInterval(() => {
    void carregar();
  }, POLLING_INTERVAL_MS);
}

// Desliga o polling
function pararPolling(): void {
  if (intervaloPolling !== null) {
    window.clearInterval(intervaloPolling);
    intervaloPolling = null;
  }
}

// Aba escondida = sem polling. Ao voltar, atualiza na hora e retoma o intervalo.
function aoTrocarVisibilidade(): void {
  if (document.hidden) {
    pararPolling();
    return;
  }

  void carregar();
  iniciarPolling();
}

// Configura os filtros por tipo
function configurarFiltros(): void {
  document.querySelectorAll<HTMLButtonElement>(
    '[data-filtro-tipo]'
  ).forEach((botao) => {
    botao.addEventListener('click', () => {
      filtro.tipo = botao.dataset.filtroTipo as FiltroTipo;
      paginaAtual = 1;

      atualizarBotoes();
      desenhar();
    });
  });

  document.querySelectorAll<HTMLButtonElement>(
    '[data-filtro-status]'
  ).forEach((botao) => {
    botao.addEventListener('click', () => {
      const valor = botao.dataset.filtroStatus as Exclude<
        FiltroStatus,
        'todos'
      >;

      filtro.status = filtro.status === valor ? 'todos' : valor;
      paginaAtual = 1;

      atualizarBotoes();
      desenhar();
    });
  });
}

// Configura a busca da barra superior
function aoDigitarBusca(): void {
  if (!campoBusca) return;

  filtro.busca = campoBusca.value;
  paginaAtual = 1;
  desenhar();
}

function configurarBusca(): void {
  campoBusca = pegar<HTMLInputElement>('.mr-busca');
  campoBusca.addEventListener('input', aoDigitarBusca);
}

// Atalho "/" para focar a busca
function configurarAtalhoBusca(): void {
  document.addEventListener('keydown', aoPressionarTecla);
}

function aoPressionarTecla(evento: KeyboardEvent): void {
  if (
    evento.key !== '/' ||
    evento.ctrlKey ||
    evento.metaKey ||
    evento.altKey
  ) {
    return;
  }

  const alvo = evento.target as HTMLElement | null;

  if (alvo?.matches('input, textarea, select, [contenteditable="true"]')) {
    return;
  }

  evento.preventDefault();
  pegar<HTMLInputElement>('.mr-busca').focus();
}

// Configura a ordenação da grade
function configurarOrdem(): void {
  const select = pegar<HTMLSelectElement>('#ordenar-recursos');

  select.addEventListener('change', () => {
    filtro.ordem = select.value as Ordem;
    paginaAtual = 1;
    desenhar();
  });
}

// Destaca o card movimentado
function destacarCard(recursoId: string): void {
  const grade = pegar<HTMLDivElement>('#grade-recursos');

  const card = grade.querySelector<HTMLElement>(
    `[data-id="${recursoId}"]`
  );

  if (!card) return;

  card.classList.add('mr-destaque');

  // Um destaque por vez: cancela o anterior antes de criar o novo.
  if (timerDestaque !== null) window.clearTimeout(timerDestaque);

  timerDestaque = window.setTimeout(() => {
    card.classList.remove('mr-destaque');
    timerDestaque = null;
  }, 2000);
}

// ============================================================
// MONTAR / DESMONTAR (chamados pelo roteador)
// ============================================================

/** Desenha a tela dentro de #conteudo e liga tudo o que ela precisa. */
export function montar(container: HTMLElement): void {
  const usuario = obterSessao();

  if (!usuario) {
    window.location.href = 'login.html';
    return;
  }

  // Estado limpo: a tela pode ser montada mais de uma vez na mesma sessão.
  recursosCarregados = [];
  reservasCarregadas = [];
  filtro.tipo = 'todos';
  filtro.status = 'todos';
  filtro.busca = '';
  filtro.ordem = 'padrao';
  primeiroCarregamento = true;
  carregando = false;
  assinaturaDados = '';
  paginaAtual = 1;
  ativo = true;
  geracao += 1;

  // O HTML da tela (que antes ficava no index.html) vem deste módulo.
  container.innerHTML = TEMPLATE_PAINEL;

  // Agora que o HTML existe, encontramos os elementos da paginação.
  navPaginacao = pegar<HTMLElement>('#paginacao-recursos-nav');
  listaPaginacao = pegar<HTMLUListElement>('#paginacao-recursos');
  textoPaginacao = pegar<HTMLElement>('#texto-paginacao-recursos');

  // Cabeçalho e estado inicial dos filtros
  montarCabecalho();
  atualizarBotoes();

  // Controles da tela
  configurarFiltros();
  configurarBusca();
  configurarAtalhoBusca();
  configurarOrdem();

  // Atualiza ao voltar para a aba
  document.addEventListener('visibilitychange', aoTrocarVisibilidade);

  // Atualiza o painel depois de uma movimentação feita na própria tela
  cancelarMovimentacao = aoMovimentar((mov) => {
    void carregar().then(() => {
      if (ativo) destacarCard(mov.reserva.recurso_id);
    });
  });

  // Carrega os dados e liga a atualização automática
  void carregar();
  if (!document.hidden) iniciarPolling();
}

/** Para tudo o que a tela deixou rodando (principalmente o polling). */
export function desmontar(): void {
  ativo = false;
  geracao += 1;
  pararPolling();

  document.removeEventListener('visibilitychange', aoTrocarVisibilidade);
  document.removeEventListener('keydown', aoPressionarTecla);

  // A barra superior é fixa: remove o listener e limpa a busca dela.
  if (campoBusca) {
    campoBusca.removeEventListener('input', aoDigitarBusca);
    campoBusca.value = '';
    campoBusca = null;
  }

  cancelarMovimentacao?.();
  cancelarMovimentacao = null;

  if (timerDestaque !== null) {
    window.clearTimeout(timerDestaque);
    timerDestaque = null;
  }

  // Zera o estado da tela (o próximo montar começa do zero).
  recursosCarregados = [];
  reservasCarregadas = [];
  filtro.tipo = 'todos';
  filtro.status = 'todos';
  filtro.busca = '';
  filtro.ordem = 'padrao';
  assinaturaDados = '';
  paginaAtual = 1;
  primeiroCarregamento = true;
  carregando = false;
}
