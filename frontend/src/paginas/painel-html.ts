// ============================================================
// painel-html.ts: HTML da tela de Painel
// Antes esse bloco ficava no index.html. Agora a tela e montada
// dentro de #conteudo pelo painel.ts (funcao montar).
// E so marcacao estatica: nao ha dado de usuario aqui.
// ============================================================

export const TEMPLATE_PAINEL = String.raw`
        <header class="mr-page-head">
          <h1 id="saudacao">Bom dia, Ana</h1>
          <p id="data-pagina">—</p>
        </header>

        <!-- Indicadores -->
        <section aria-label="Indicadores de disponibilidade" class="row g-3 mb-4">

          <div class="col-6 col-xl-3">
            <article class="mr-kpi">
              <div class="mr-kpi-topo">
                <span class="mr-kpi-rotulo">Salas cirúrgicas livres</span>
                <span class="mr-kpi-icone" aria-hidden="true">
                  <i class="bi bi-door-open"></i>
                </span>
              </div>
              <p class="mr-kpi-valor">
                <strong id="kpi-salas-livres">0</strong>
                <span class="mr-kpi-de">de <span id="kpi-salas-total">0</span></span>
              </p>
              <div class="progress" role="progressbar"
                   aria-label="Percentual de salas livres"
                   aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
                <div id="progresso-salas" class="progress-bar"></div>
              </div>
              <p class="mr-kpi-sub" id="kpi-salas-sub">—</p>
            </article>
          </div>

          <div class="col-6 col-xl-3">
            <article class="mr-kpi">
              <div class="mr-kpi-topo">
                <span class="mr-kpi-rotulo">Equipamentos disponíveis</span>
                <span class="mr-kpi-icone" aria-hidden="true">
                  <i class="bi bi-box-seam"></i>
                </span>
              </div>
              <p class="mr-kpi-valor">
                <strong id="kpi-equipamentos">0</strong>
                <span class="mr-kpi-de">de <span id="kpi-equipamentos-total">0</span></span>
              </p>
              <div class="progress" role="progressbar"
                   aria-label="Percentual de equipamentos disponíveis"
                   aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
                <div id="progresso-equipamentos" class="progress-bar"></div>
              </div>
              <p class="mr-kpi-sub" id="kpi-equipamentos-sub">—</p>
            </article>
          </div>

          <div class="col-6 col-xl-3">
            <article class="mr-kpi">
              <div class="mr-kpi-topo">
                <span class="mr-kpi-rotulo">Em uso agora</span>
                <span class="mr-kpi-icone mr-kpi-icone-ambar" aria-hidden="true">
                  <i class="bi bi-clock"></i>
                </span>
              </div>
              <p class="mr-kpi-valor">
                <strong id="kpi-em-uso">0</strong>
              </p>
              <div class="mr-kpi-espaco" aria-hidden="true"></div>
              <p class="mr-kpi-sub" id="kpi-em-uso-sub">—</p>
            </article>
          </div>

          <div class="col-6 col-xl-3">
            <article class="mr-kpi">
              <div class="mr-kpi-topo">
                <span class="mr-kpi-rotulo">Devoluções hoje</span>
                <span class="mr-kpi-icone mr-kpi-icone-verde" aria-hidden="true">
                  <i class="bi bi-arrow-counterclockwise"></i>
                </span>
              </div>
              <p class="mr-kpi-valor">
                <strong id="kpi-devolucoes">0</strong>
              </p>
              <div class="mr-kpi-espaco" aria-hidden="true"></div>
              <p class="mr-kpi-sub" id="kpi-devolucoes-sub">—</p>
            </article>
          </div>

        </section>

        <div class="mr-painel-corpo">
          <section class="mr-recursos" aria-label="Recursos hospitalares">
            <div class="mr-filtros">
              <div class="mr-segmentado" role="group" aria-label="Filtrar por tipo de recurso">
                <button type="button" class="mr-segmento ativo"
                        data-filtro-tipo="todos" aria-pressed="true">
                  Todos <span class="mr-contagem" data-contagem-tipo="todos">0</span>
                </button>
                <button type="button" class="mr-segmento"
                        data-filtro-tipo="sala" aria-pressed="false">
                  Salas <span class="mr-contagem" data-contagem-tipo="sala">0</span>
                </button>
                <button type="button" class="mr-segmento"
                        data-filtro-tipo="equipamento" aria-pressed="false">
                  Equipamentos <span class="mr-contagem" data-contagem-tipo="equipamento">0</span>
                </button>
              </div>

              <div class="mr-status-filtros" role="group" aria-label="Filtrar por disponibilidade">
                <button type="button" class="mr-chip"
                        data-filtro-status="livre" aria-pressed="false">
                  <span class="mr-chip-dot mr-chip-dot-livre" aria-hidden="true"></span>
                  Disponíveis
                  <span class="mr-contagem" data-contagem-status="livre">0</span>
                </button>
                <button type="button" class="mr-chip"
                        data-filtro-status="uso" aria-pressed="false">
                  <span class="mr-chip-dot mr-chip-dot-uso" aria-hidden="true"></span>
                  Em uso
                  <span class="mr-contagem" data-contagem-status="uso">0</span>
                </button>

                <label class="mr-ordenar">
                  <i class="bi bi-sort-down" aria-hidden="true"></i>
                  <select id="ordenar-recursos" aria-label="Ordenar recursos">
                    <option value="padrao">Status</option>
                    <option value="nome">Nome</option>
                    <option value="patrimonio">Patrimônio</option>
                  </select>
                  <i class="bi bi-chevron-down" aria-hidden="true"></i>
                </label>
              </div>
            </div>

            <div id="grade-recursos" class="row g-3" aria-live="polite" tabindex="-1">
              <!-- Os cards serão inseridos pelo TypeScript -->
            </div>

            <nav id="paginacao-recursos-nav" class="mr-paginacao-recursos"
                 aria-label="Paginação de recursos" hidden>
              <p id="texto-paginacao-recursos" class="mb-0" aria-live="polite"></p>
              <ul id="paginacao-recursos" class="pagination mb-0"></ul>
            </nav>
          </section>

          <aside class="mr-atividade" aria-labelledby="titulo-atividade">
            <div class="mr-atividade-topo">
              <h2 id="titulo-atividade">Atividade recente</h2>
            </div>

            <div id="lista-atividade" class="mr-atividade-lista" aria-live="polite"></div>

            <a class="mr-atividade-link" href="#/movimentacoes">
              Ver todas as movimentações
              <i class="bi bi-arrow-right" aria-hidden="true"></i>
            </a>
          </aside>
        </div>
      

<template id="tpl-card-recurso">
    <div class="col-12 col-md-6 col-xl-4">
      <article class="mr-recurso-card">
        <div class="mr-recurso-topo">
          <span class="mr-recurso-icone">
            <i class="bi" data-icone aria-hidden="true"></i>
          </span>
          <span class="mr-badge" data-status></span>
        </div>

        <div class="mr-recurso-identificacao">
          <h3 class="mr-recurso-nome" data-nome></h3>
          <p class="mr-recurso-meta">
            <span data-tipo></span> · <strong data-patrimonio></strong>
          </p>
        </div>

        <hr class="mr-divisor">

        <div class="mr-recurso-info" data-detalhes></div>

        <button type="button" class="mr-btn-acao" data-acao></button>
      </article>
    </div>
  </template>
`;
