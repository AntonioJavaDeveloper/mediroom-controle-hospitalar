import { pegar } from '../util/dom.js';
import { aplicarEstadoConexao } from '../util/conexao.js';
import { USUARIO_ATUAL } from '../api/config.js';

type Pagina = 'painel' | 'historico' | 'cadastro' | 'responsaveis';

interface ItemMenu {
  id: Pagina;
  secao: string;
  rotulo: string;  // menu lateral (computador)
  curto: string;   // barra de baixo (celular)
  icone: string;   // nome do ícone no Bootstrap Icons
  href: string;
}

const ITENS: ItemMenu[] = [
  { id: 'painel', secao: 'Operação', rotulo: 'Painel de recursos', curto: 'Painel', icone: 'grid', href: 'index.html' },
  { id: 'historico', secao: 'Operação', rotulo: 'Movimentações', curto: 'Movimentações', icone: 'clock-history', href: 'historico.html' },
  { id: 'cadastro', secao: 'Gestão', rotulo: 'Cadastrar ativo', curto: 'Cadastrar', icone: 'plus-square', href: 'cadastro.html' },
  { id: 'responsaveis', secao: 'Gestão', rotulo: 'Responsáveis', curto: 'Responsáveis', icone: 'people', href: 'responsaveis.html' },
];

function itemMenu(item: ItemMenu, paginaAtiva: Pagina): string {
  const atual = item.id === paginaAtiva ? ' aria-current="page"' : '';
  const contador = item.id === 'historico' ? '<span id="contador-movimentacoes" class="mr-contador"></span>' : '';
  return `
    <a class="mr-menu-item" href="${item.href}"${atual}>
      <i class="bi bi-${item.icone}" aria-hidden="true"></i>
      <span class="mr-rotulo">${item.rotulo}</span>
      <span class="mr-rotulo-curto">${item.curto}</span>
      ${contador}
    </a>`;
}

function iniciais(nome: string): string {
  return nome.split(' ').filter(Boolean).slice(0, 2).map((p) => p.charAt(0)).join('').toUpperCase();
}

export function montarLayout(paginaAtiva: Pagina): void {
  const grupo = (secao: string) =>
    ITENS.filter((i) => i.secao === secao).map((i) => itemMenu(i, paginaAtiva)).join('');

  pegar('#menu-lateral').innerHTML = `
    <a class="mr-marca" href="index.html" aria-label="MediRoom — ir para o painel">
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
        <span class="mr-avatar" aria-hidden="true">${iniciais(USUARIO_ATUAL.nome)}</span>
        <span><strong>${USUARIO_ATUAL.nome}</strong><small>${USUARIO_ATUAL.registro}</small></span>
        <button type="button" class="mr-sair" aria-label="Sair"><i class="bi bi-box-arrow-right" aria-hidden="true"></i></button>
      </div>
    </div>`;

  pegar('#barra-superior').innerHTML = `
    <div class="mr-busca-caixa">
      <label class="visually-hidden" for="busca-principal">Buscar sala, equipamento ou patrimônio</label>
      <i class="bi bi-search" aria-hidden="true"></i>
      <input type="search" id="busca-principal" class="form-control mr-busca"
             placeholder="Buscar sala, equipamento ou patrimônio">
      <kbd class="mr-atalho-busca" aria-hidden="true">/</kbd>
    </div>
    <span id="selo-sync" class="live-indicator live-indicator--ok" role="status" aria-live="polite">Ao vivo</span>
    <button type="button" id="btn-nova-retirada" class="btn btn-primary">
      <i class="bi bi-plus-lg" aria-hidden="true"></i> Nova retirada
    </button>`;

  // Restaura o estado de conexão que a página anterior deixou salvo
  aplicarEstadoConexao();
}