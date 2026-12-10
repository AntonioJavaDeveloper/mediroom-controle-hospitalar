// ============================================================
// historico.ts — tela de Movimentações (montada dentro de #conteudo)
//
// Esta tela inicia (e o desmontar() precisa parar):
//   - inscrição em movimentações ......... cancelarMovimentacao
//   - requisições em andamento ........... controladas por "geracao"
//   - listeners das abas/busca/filtros ... ficam nos elementos, que são
//     removidos do DOM pelo roteador (não precisam de removeEventListener)
//   - setTimeout(() => revokeObjectURL) .. só libera a memória do CSV
//     exportado; não é uma tarefa recorrente da tela
// ============================================================

import * as api from '../api/api.js';
import type { Recurso, Reserva } from '../tipos.js';
import { pegar } from '../util/dom.js';
import { data, duracao, hora } from '../util/formatar.js';
import '../componentes/retirada.js'; // liga o botão "Nova retirada" da barra superior
import { abrirDevolucao } from '../componentes/devolucao.js';
import { aoMovimentar } from '../util/eventos.js';
import { registrarFalha, registrarSucesso } from '../util/conexao.js';
import { tipoDoRecurso as tipoDoRecursoCadastrado } from '../tipos.js';
import { TEMPLATE_HISTORICO } from './historico-html.js';

const POR_PAGINA = 10;

type Aba = 'ativas' | 'concluidas' | 'todas';
type Periodo = 'hoje' | 'ultimos-7-dias' | 'todos';
type Tipo = 'todos' | 'sala' | 'equipamento';

const filtro: { aba: Aba; busca: string; periodo: Periodo; tipo: Tipo } = {
    aba: 'todas',
    busca: '',
    periodo: 'todos',
    tipo: 'todos',
};

// Elementos da tela: são encontrados depois que a tela é montada
let corpo: HTMLTableSectionElement;
let template: HTMLTemplateElement;
let mensagem: HTMLElement;
let textoPaginacao: HTMLElement;
let paginacao: HTMLUListElement;
let campoBusca: HTMLInputElement;
let campoPeriodo: HTMLSelectElement;
let campoTipo: HTMLSelectElement;
let botaoLimpar: HTMLButtonElement;
let botaoExportar: HTMLButtonElement;

const reservas: Reserva[] = [];
const recursos = new Map<string, Recurso>();
let paginaAtual = 1;
let primeiroCarregamento = true;

// Muda a cada montagem/desmontagem para descartar respostas atrasadas.
let geracao = 0;
let cancelarMovimentacao: (() => void) | null = null;

// Abas (preenchidas no montar, depois que o HTML existe)
let abas: { nome: Aba; botao: HTMLButtonElement; contador: HTMLElement }[] = [];

function normalizar(texto: string): string {
    return texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

function recursoDaReserva(reserva: Reserva): Recurso | undefined {
    return recursos.get(reserva.recurso_id);
}

function tipoDoRecurso(reserva: Reserva): Exclude<Tipo, 'todos'> {
    const recurso = recursoDaReserva(reserva);

    return recurso && tipoDoRecursoCadastrado(recurso) === 'sala' ? 'sala' : 'equipamento';
}

function passaNosFiltros(reserva: Reserva): boolean {
    const recurso = recursoDaReserva(reserva);
    const termo = normalizar(filtro.busca.trim());

    if (
        termo &&
        !normalizar(
            [
                recurso?.nome ?? 'Recurso desconhecido',
                recurso?.patrimonio ?? '',
                reserva.responsavel,
            ].join(' '),
        ).includes(termo)
    ) {
        return false;
    }

    const retirada = new Date(reserva.data_retirada);
    if (filtro.periodo === 'hoje') {
        const inicioHoje = new Date();
        inicioHoje.setHours(0, 0, 0, 0);
        if (retirada < inicioHoje) return false;
    } else if (filtro.periodo === 'ultimos-7-dias') {
        const limite = Date.now() - 7 * 24 * 60 * 60 * 1000;
        if (retirada.getTime() < limite) return false;
    }

    return filtro.tipo === 'todos' || tipoDoRecurso(reserva) === filtro.tipo;
}

function definirTextoData(celula: HTMLElement, iso: string | null): void {
    const dataEl = pegar<HTMLElement>('[data-data]', celula);
    const horaEl = pegar<HTMLElement>('[data-hora]', celula);
    if (iso) {
        dataEl.textContent = data(iso);
        horaEl.textContent = hora(iso);
    } else {
        const badge = document.createElement('span');
        badge.className = 'mr-badge-uso';
        badge.textContent = 'Em uso';
        dataEl.replaceChildren(badge);
        horaEl.textContent = '';
    }
}

function desenharLinha(reserva: Reserva): HTMLTableRowElement {
    const linha = template.content.firstElementChild?.cloneNode(true);
    if (!(linha instanceof HTMLTableRowElement)) {
        throw new Error('O template da linha do histórico está vazio.');
    }

    const recurso = recursoDaReserva(reserva);
    const tipo = tipoDoRecurso(reserva);
    const icone = pegar<HTMLElement>('.mr-icone-recurso', linha);
    icone.firstElementChild?.classList.add(
        'bi',
        tipo === 'sala' ? 'bi-building' : 'bi-heart-pulse',
    );
    pegar('[data-recurso-nome]', linha).textContent = recurso?.nome ?? 'Recurso desconhecido';
    pegar('[data-recurso-patrimonio]', linha).textContent =
        recurso?.patrimonio ?? 'Patrimônio não informado';
    pegar('[data-responsavel]', linha).textContent = reserva.responsavel;
    pegar('[data-equipe]', linha).textContent = reserva.setor;
    pegar('[data-procedimento]', linha).textContent = reserva.procedimento || '—';
    definirTextoData(pegar('[data-retirada]', linha), reserva.data_retirada);
    definirTextoData(pegar('[data-devolucao]', linha), reserva.data_devolucao);
    pegar('[data-duracao]', linha).textContent = duracao(
        reserva.data_retirada,
        reserva.data_devolucao,
    );

    const celulaAcao = pegar('[data-acao]', linha);
    if (reserva.data_devolucao === null && recurso) {
        const devolver = document.createElement('button');
        devolver.type = 'button';
        devolver.className = 'btn btn-sm btn-outline mt-2';
        devolver.textContent = 'Devolver';
        devolver.addEventListener('click', () => abrirDevolucao(recurso, reserva));
        celulaAcao.append(devolver);
    } else {
        celulaAcao.textContent = '—';
    }

    return linha;
}

function desenharPaginacao(total: number): void {
    paginacao.replaceChildren();
    const totalPaginas = Math.ceil(total / POR_PAGINA);
    if (totalPaginas < 2) return;

    const adicionarBotao = (
        rotulo: string,
        destino: number,
        desabilitado: boolean,
        ariaLabel: string,
    ) => {
        const item = document.createElement('li');
        item.className = `page-item${desabilitado ? ' disabled' : ''}`;
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'page-link';
        botao.textContent = rotulo;
        botao.setAttribute('aria-label', ariaLabel);
        botao.disabled = desabilitado;
        botao.addEventListener('click', () => {
            paginaAtual = destino;
            desenhar();
        });
        item.append(botao);
        paginacao.append(item);
    };

    adicionarBotao('‹', paginaAtual - 1, paginaAtual === 1, 'Página anterior');
    for (let numero = 1; numero <= totalPaginas; numero++) {
        const item = document.createElement('li');
        item.className = `page-item${numero === paginaAtual ? ' active' : ''}`;
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'page-link';
        botao.textContent = String(numero);
        botao.setAttribute('aria-label', `Página ${numero}`);
        if (numero === paginaAtual) botao.setAttribute('aria-current', 'page');
        botao.addEventListener('click', () => {
            paginaAtual = numero;
            desenhar();
        });
        item.append(botao);
        paginacao.append(item);
    }
    adicionarBotao('›', paginaAtual + 1, paginaAtual === totalPaginas, 'Próxima página');
}

function temFiltroAtivo(): boolean {
    return (
        filtro.aba !== 'todas' ||
        filtro.busca.trim() !== '' ||
        filtro.periodo !== 'todos' ||
        filtro.tipo !== 'todos'
    );
}

function atualizarAcoes(totalVisivel: number): void {
    botaoLimpar.disabled = !temFiltroAtivo();
    botaoExportar.disabled = totalVisivel === 0;
    botaoExportar.title = totalVisivel === 0 ? 'Nenhuma movimentação para exportar' : '';
}

function desenhar(): void {
    const baseFiltrada = reservas.filter(passaNosFiltros);    const ativas = baseFiltrada.filter((reserva) => reserva.data_devolucao === null);
    const concluidas = baseFiltrada.filter((reserva) => reserva.data_devolucao !== null);
    const contagens: Record<Aba, number> = {
        ativas: ativas.length,
        concluidas: concluidas.length,
        todas: baseFiltrada.length,
    };

    for (const aba of abas) {
        aba.contador.textContent = String(contagens[aba.nome]);
        const selecionada = aba.nome === filtro.aba;
        aba.botao.setAttribute('aria-pressed', String(selecionada));
        aba.botao.classList.toggle('ativa', selecionada);
    }

    const lista =
        filtro.aba === 'ativas' ? ativas : filtro.aba === 'concluidas' ? concluidas : baseFiltrada;
    const totalPaginas = Math.ceil(lista.length / POR_PAGINA);
    paginaAtual = Math.min(paginaAtual, Math.max(totalPaginas, 1));
    const inicio = (paginaAtual - 1) * POR_PAGINA;
    const itensDaPagina = lista.slice(inicio, inicio + POR_PAGINA);

    corpo.replaceChildren(...itensDaPagina.map(desenharLinha));
    mensagem.textContent = lista.length === 0 ? 'Nenhuma movimentação encontrada.' : '';
    mensagem.classList.toggle('text-secondary', lista.length === 0);

    const de = lista.length === 0 ? 0 : inicio + 1;
    const ate = Math.min(inicio + POR_PAGINA, lista.length);
    textoPaginacao.textContent = `Mostrando ${de}–${ate} de ${lista.length} movimentações`;
    desenharPaginacao(lista.length);
    atualizarAcoes(lista.length);
}

function escaparCsv(valor: string): string {
    return `"${valor.replaceAll('"', '""')}"`;
}

function dataParaNome(): string {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
}

function exportarCsv(): void {
    const lista = reservas
        .filter(passaNosFiltros)
        .filter(
            (reserva) =>
                filtro.aba === 'todas' ||
                (filtro.aba === 'ativas' && reserva.data_devolucao === null) ||
                (filtro.aba === 'concluidas' && reserva.data_devolucao !== null),
        );
    const linhas = [
        [
            'Recurso',
            'Patrimônio',
            'Responsável',
            'Equipe',
            'Procedimento',
            'Retirada',
            'Devolução',
            'Duração',
        ],
        ...lista.map((reserva) => {
            const recurso = recursoDaReserva(reserva);
            return [
                recurso?.nome ?? 'Recurso desconhecido',
                recurso?.patrimonio ?? '',
                reserva.responsavel,
                reserva.setor,
                reserva.procedimento,
                `${data(reserva.data_retirada)} ${hora(reserva.data_retirada)}`,
                reserva.data_devolucao
                    ? `${data(reserva.data_devolucao)} ${hora(reserva.data_devolucao)}`
                    : 'Em uso',
                duracao(reserva.data_retirada, reserva.data_devolucao),
            ];
        }),
    ];
    const csv = linhas.map((linha) => linha.map(escaparCsv).join(';')).join('\r\n');
    const arquivo = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(arquivo);
    const link = document.createElement('a');
    link.href = url;
    link.download = `movimentacoes-${dataParaNome()}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function ligarEventos(): void {
    for (const aba of abas) {
        aba.botao.addEventListener('click', () => {
            filtro.aba = aba.nome;
            paginaAtual = 1;
            desenhar();
        });
    }

    campoBusca.addEventListener('input', () => {
        filtro.busca = campoBusca.value;
        paginaAtual = 1;
        desenhar();
    });
    campoPeriodo.addEventListener('change', () => {
        filtro.periodo = campoPeriodo.value as Periodo;
        paginaAtual = 1;
        desenhar();
    });
    campoTipo.addEventListener('change', () => {
        filtro.tipo = campoTipo.value as Tipo;
        paginaAtual = 1;
        desenhar();
    });
    pegar('#form-filtros').addEventListener('submit', (evento) => evento.preventDefault());
    botaoLimpar.addEventListener('click', () => {
        filtro.aba = 'todas';
        filtro.busca = '';
        filtro.periodo = 'todos';
        filtro.tipo = 'todos';
        campoBusca.value = '';
        campoPeriodo.value = 'todos';
        campoTipo.value = 'todos';
        paginaAtual = 1;
        desenhar();
    });
    botaoExportar.addEventListener('click', exportarCsv);
}

function blocoSkeleton(extra = ''): HTMLDivElement {
    const bloco = document.createElement('div');
    bloco.className = `mr-skeleton${extra ? ` ${extra}` : ''}`;
    return bloco;
}

function celulaTextoSkeleton(linhas: number): HTMLTableCellElement {
    const celula = document.createElement('td');
    const textos = document.createElement('div');
    textos.className = 'mr-skeleton-textos';

    for (let i = 0; i < linhas; i++) {
        textos.append(
            blocoSkeleton(
                i === 0 ? 'mr-skeleton-texto' : 'mr-skeleton-texto curto',
            ),
        );
    }

    celula.append(textos);
    return celula;
}

function celulaRecursoSkeleton(): HTMLTableCellElement {
    const celula = document.createElement('td');
    const recurso = document.createElement('div');
    recurso.className = 'mr-skeleton-recurso';

    const icone = blocoSkeleton('mr-skeleton-icone');
    const textos = document.createElement('div');
    textos.className = 'mr-skeleton-textos';
    textos.append(
        blocoSkeleton('mr-skeleton-texto'),
        blocoSkeleton('mr-skeleton-texto curto'),
    );

    recurso.append(icone, textos);
    celula.append(recurso);
    return celula;
}

function celulaAcaoSkeleton(): HTMLTableCellElement {
    const celula = document.createElement('td');
    celula.append(blocoSkeleton('mr-skeleton-acao'));
    return celula;
}

function mostrarSkeleton(): void {
    const fragmento = document.createDocumentFragment();

    for (let i = 0; i < 6; i++) {
        const linha = document.createElement('tr');
        linha.className = 'mr-skeleton-linha';
        linha.setAttribute('aria-hidden', 'true');

        linha.append(
            celulaRecursoSkeleton(),
            celulaTextoSkeleton(2),
            celulaTextoSkeleton(1),
            celulaTextoSkeleton(2),
            celulaTextoSkeleton(2),
            celulaTextoSkeleton(1),
            celulaAcaoSkeleton(),
        );

        fragmento.append(linha);
    }

    corpo.replaceChildren(fragmento);
    corpo.setAttribute('aria-busy', 'true');
    textoPaginacao.textContent = 'Carregando movimentações...';
    mensagem.textContent = 'Carregando movimentações...';
    mensagem.setAttribute('role', 'status');
    mensagem.classList.remove('mr-alerta-erro', 'text-secondary');
}

async function carregar(): Promise<void> {
    if (primeiroCarregamento) {
        mostrarSkeleton();
    }

    const minhaGeracao = geracao;

    try {
        const [listaReservas, listaRecursos] = await Promise.all([
            api.listarReservas(),
            api.listarRecursos(),
        ]);

        // Se o usuário já trocou de tela, descarta esta resposta atrasada.
        if (minhaGeracao !== geracao) return;

        reservas.length = 0;
        recursos.clear();
        reservas.push(
            ...listaReservas.sort(
                (a, b) => new Date(b.data_retirada).getTime() - new Date(a.data_retirada).getTime(),
            ),
        );
        for (const recurso of listaRecursos) recursos.set(recurso.id, recurso);
        desenhar();
        registrarSucesso();
    } catch (erro) {
        if (minhaGeracao !== geracao) return;

        corpo.replaceChildren();
        textoPaginacao.textContent = '';
        const detalhe = erro instanceof Error ? erro.message : 'Erro inesperado.';
        mensagem.textContent = `Não foi possível carregar o histórico. ${detalhe}`;
        mensagem.setAttribute('role', 'alert');
        mensagem.classList.add('mr-alerta-erro');
        console.error('Erro ao carregar histórico de movimentações:', erro);
        registrarFalha();
    } finally {
        if (minhaGeracao === geracao) {
            primeiroCarregamento = false;
            corpo.removeAttribute('aria-busy');
        }
    }
}

// ============================================================
// MONTAR / DESMONTAR (chamados pelo roteador)
// ============================================================

/** Desenha a tela dentro de #conteudo e liga tudo o que ela precisa. */
export function montar(container: HTMLElement): void {
    // Estado limpo: a tela pode ser montada mais de uma vez na mesma sessão.
    reservas.length = 0;
    recursos.clear();
    paginaAtual = 1;
    primeiroCarregamento = true;
    filtro.aba = 'todas';
    filtro.busca = '';
    filtro.periodo = 'todos';
    filtro.tipo = 'todos';
    geracao += 1;

    // O HTML da tela (que antes ficava no historico.html) vem deste módulo.
    container.innerHTML = TEMPLATE_HISTORICO;

    // Agora que o HTML existe, encontramos os elementos da tela.
    corpo = pegar<HTMLTableSectionElement>('#corpo-historico');
    template = pegar<HTMLTemplateElement>('#tpl-linha');
    mensagem = pegar('#mensagem-historico');
    textoPaginacao = pegar('#texto-paginacao');
    paginacao = pegar<HTMLUListElement>('#paginacao');
    campoBusca = pegar<HTMLInputElement>('#busca');
    campoPeriodo = pegar<HTMLSelectElement>('#periodo');
    campoTipo = pegar<HTMLSelectElement>('#tipo');
    botaoLimpar = pegar<HTMLButtonElement>('#btn-limpar');
    botaoExportar = pegar<HTMLButtonElement>('#btn-exportar');

    abas = [
        { nome: 'ativas', botao: pegar<HTMLButtonElement>('#aba-ativas'), contador: pegar('#cont-ativas') },
        { nome: 'concluidas', botao: pegar<HTMLButtonElement>('#aba-concluidas'), contador: pegar('#cont-concluidas') },
        { nome: 'todas', botao: pegar<HTMLButtonElement>('#aba-todas'), contador: pegar('#cont-todas') },
    ];

    ligarEventos();

    // Atualiza a lista quando uma retirada/devolução acontece.
    cancelarMovimentacao = aoMovimentar(() => {
        void carregar();
    });

    void carregar();
}

/** Para tudo o que a tela deixou rodando. */
export function desmontar(): void {
    geracao += 1;

    cancelarMovimentacao?.();
    cancelarMovimentacao = null;

    // Zera o estado da tela (o próximo montar começa do zero).
    reservas.length = 0;
    recursos.clear();
    paginaAtual = 1;
    primeiroCarregamento = true;
    abas = [];
}
