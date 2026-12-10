import { pegar, escapar } from '../util/dom.js';
import { aplicarEstadoConexao } from '../util/conexao.js';
import { obterSessao, encerrarSessao } from '../util/sessao.js';

type Pagina = 'painel' | 'historico' | 'cadastro' | 'responsaveis';

export type { Pagina };

interface ItemMenu {
  id: Pagina;
  secao: string;
  rotulo: string;  // menu lateral (computador)
  curto: string;   // barra de baixo (celular)
  icone: string;   // nome do ícone no Bootstrap Icons
  href: string;
}

const ITENS: ItemMenu[] = [
  { id: 'painel', secao: 'Operação', rotulo: 'Painel de recursos', curto: 'Painel', icone: 'grid', href: '#/painel' },
  { id: 'historico', secao: 'Operação', rotulo: 'Movimentações', curto: 'Movimentações', icone: 'clock-history', href: '#/movimentacoes' },
  { id: 'cadastro', secao: 'Gestão', rotulo: 'Cadastrar ativo', curto: 'Cadastrar', icone: 'plus-square', href: '#/cadastro' },
  { id: 'responsaveis', secao: 'Gestão', rotulo: 'Responsáveis', curto: 'Responsáveis', icone: 'people', href: '#/responsaveis' },
];

function itemMenu(item: ItemMenu): string {
  const contador = item.id === 'historico' ? '<span id="contador-movimentacoes" class="mr-contador"></span>' : '';
  return `
    <a class="mr-menu-item" href="${item.href}" data-pagina="${item.id}">
      <i class="bi bi-${item.icone}" aria-hidden="true"></i>
      <span class="mr-rotulo">${item.rotulo}</span>
      <span class="mr-rotulo-curto">${item.curto}</span>
      ${contador}
    </a>`;
}

function iniciais(nome: string): string {
  return nome.split(' ').filter(Boolean).slice(0, 2).map((p) => p.charAt(0)).join('').toUpperCase();
}

export function montarLayout(): void {
  const usuario = obterSessao();

  if (!usuario) {
    window.location.replace('login.html');
    return;
  }

  const grupo = (secao: string) =>
    ITENS.filter((i) => i.secao === secao).map((i) => itemMenu(i)).join('');

  pegar('#menu-lateral').innerHTML = `
    <a class="mr-marca" href="#/painel" aria-label="MediRoom — ir para o painel">
      <span class="mr-logo"><i class="bi bi-activity" aria-hidden="true"></i></span>
      <span>
        <span class="mr-marca-nome">Medi<span class="mr-marca-room">Room</span></span>
        <span class="mr-marca-sub">Rastreabilidade cirúrgica</span>
      </span>
    </a>

    <div class="mr-menu-secao">Operação</div>
    ${grupo('Operação')}
    <div class="mr-menu-secao">Gestão</div>
    ${grupo('Gestão')}

    <div class="mr-menu-rodape">
      <div class="mr-local">
        <i class="bi bi-geo-alt" aria-hidden="true"></i>
        <span><strong>Centro Cirúrgico</strong><small>Bloco A · Plantão diurno</small></span>
      </div>
      <div class="mr-usuario">
        <span class="mr-avatar" aria-hidden="true">${escapar(iniciais(usuario.nome))}</span>
        <span><strong>${escapar(usuario.nome)}</strong><small>${escapar(usuario.credenciais)}</small></span>
        <button type="button" class="mr-sair" aria-label="Sair"><i class="bi bi-box-arrow-right" aria-hidden="true"></i></button>
      </div>
    </div>`;

  pegar('#barra-superior').innerHTML = `
    <div class="mr-usuario-mobile">
      <span class="mr-avatar" aria-hidden="true">${escapar(iniciais(usuario.nome))}</span>
      <span class="mr-usuario-mobile-texto">
        <strong title="${escapar(usuario.nome)}">${escapar(usuario.nome)}</strong>
        <small>${escapar(usuario.credenciais)}</small>
      </span>
    </div>
    <div class="mr-busca-caixa" hidden>
      <label class="visually-hidden" for="busca-principal">Buscar sala, equipamento ou patrimônio</label>
      <i class="bi bi-search" aria-hidden="true"></i>
      <input type="search" id="busca-principal" class="form-control mr-busca"
             placeholder="Buscar sala, equipamento ou patrimônio">
      <kbd class="mr-atalho-busca" aria-hidden="true">/</kbd>
    </div>
    <span id="selo-sync" class="live-indicator live-indicator--ok" role="status" aria-live="polite">Ao vivo</span>
    <button type="button" class="mr-sair-mobile" aria-label="Sair do MediRoom" title="Sair">
      <i class="bi bi-box-arrow-right" aria-hidden="true"></i>
    </button>
    <button type="button" id="btn-nova-retirada" class="btn btn-primary">
      <i class="bi bi-plus-lg" aria-hidden="true"></i> Nova retirada
    </button>`;

  // Sair é o único caminho de volta para a tela de login.
  document.querySelectorAll<HTMLButtonElement>('.mr-sair, .mr-sair-mobile').forEach((botao) => {
    botao.addEventListener('click', () => {
      encerrarSessao();
      window.location.replace('login.html');
    });
  });

  // Restaura o estado de conexão que a página anterior deixou salvo
  aplicarEstadoConexao();
}

/** Marca o item do menu da tela atual, sem recriar o menu (evita a piscada). */
export function marcarPaginaAtiva(pagina: Pagina): void {
  document.querySelectorAll<HTMLAnchorElement>('.mr-menu-item').forEach((item) => {
    if (item.dataset.pagina === pagina) {
      item.setAttribute('aria-current', 'page');
    } else {
      item.removeAttribute('aria-current');
    }
  });
}

/** A busca da barra superior só filtra o painel; nas demais telas, fica oculta. */
export function atualizarBarraSuperior(pagina: Pagina): void {
  const caixaBusca = document.querySelector<HTMLElement>('.mr-busca-caixa');
  caixaBusca?.toggleAttribute('hidden', pagina !== 'painel');
}