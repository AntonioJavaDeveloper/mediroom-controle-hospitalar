// ============================================================
// historico-html.ts: HTML da tela de Movimentacoes
// Antes esse bloco ficava no historico.html. Agora a tela e montada
// dentro de #conteudo pelo historico.ts (funcao montar).
// E so marcacao estatica: nao ha dado de usuario aqui.
// ============================================================

export const TEMPLATE_HISTORICO = String.raw`
                    <div class="mb-4">
                        <h1 class="h3 mb-1">Movimentações</h1>
                        <p class="text-secondary mb-0">
                            Retiradas e devoluções de salas e equipamentos.
                        </p>
                    </div>

                    <section class="mr-card mb-3" aria-label="Filtros de movimentações">
                        <div class="mr-abas" role="group" aria-label="Status das movimentações">
                            <button
                                type="button"
                                id="aba-ativas"
                                class="mr-aba"
                                aria-pressed="false"
                            >
                                Ativas <span id="cont-ativas" class="mr-contador-aba">0</span>
                            </button>
                            <button
                                type="button"
                                id="aba-concluidas"
                                class="mr-aba"
                                aria-pressed="false"
                            >
                                Concluídas
                                <span id="cont-concluidas" class="mr-contador-aba">0</span>
                            </button>
                            <button type="button" id="aba-todas" class="mr-aba" aria-pressed="true">
                                Todas <span id="cont-todas" class="mr-contador-aba">0</span>
                            </button>
                        </div>

                        <form id="form-filtros" class="row g-3 align-items-end pt-3">
                            <div class="col-12 col-lg-4">
                                <label for="busca" class="form-label">Buscar</label>
                                <div class="mr-busca-filtro">
                                    <i class="bi bi-search" aria-hidden="true"></i>
                                    <input
                                        type="search"
                                        id="busca"
                                        class="form-control"
                                        placeholder="Recurso, patrimônio ou responsável"
                                    />
                                </div>
                            </div>
                            <div class="col-6 col-lg-2">
                                <label for="periodo" class="form-label">Período</label>
                                <select id="periodo" class="form-select mr-select">
                                    <option value="hoje">Hoje</option>
                                    <option value="ultimos-7-dias">Últimos 7 dias</option>
                                    <option value="todos" selected>Todos</option>
                                </select>
                            </div>
                            <div class="col-6 col-lg-2">
                                <label for="tipo" class="form-label">Tipo</label>
                                <select id="tipo" class="form-select mr-select">
                                    <option value="todos" selected>Todos</option>
                                    <option value="sala">Salas</option>
                                    <option value="equipamento">Equipamentos</option>
                                </select>
                            </div>
                            <div class="col-12 col-lg-4 mr-filtros-acoes">
                                <button
                                    type="button"
                                    id="btn-limpar"
                                    class="btn btn-link px-0 mr-limpar-filtros"
                                    disabled
                                >
                                    Limpar filtros
                                </button>
                                <button type="button" id="btn-exportar" class="btn btn-outline" disabled>
                                    <i class="bi bi-download me-1" aria-hidden="true"></i>Exportar CSV
                                </button>
                            </div>
                        </form>
                    </section>

                    <p id="mensagem-historico" class="mb-2" role="status" aria-live="polite"></p>

                    <div class="mr-card p-0">
                        <div class="table-responsive mr-tabela-scroll-x">
                            <table class="table align-middle mb-0">
                                <caption class="visually-hidden">
                                    Histórico de movimentações de recursos
                                </caption>
                                <thead>
                                    <tr>
                                        <th scope="col">Recurso</th>
                                        <th scope="col">Responsável</th>
                                        <th scope="col">Procedimento</th>
                                        <th scope="col">Retirada</th>
                                        <th scope="col">Devolução</th>
                                        <th scope="col">Duração</th>
                                        <th scope="col">Ação</th>
                                    </tr>
                                </thead>
                                <tbody id="corpo-historico"></tbody>
                            </table>
                        </div>
                    </div>

                    <div
                        class="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-3"
                    >
                        <p id="texto-paginacao" class="mb-0" aria-live="polite"></p>
                        <nav aria-label="Paginação">
                            <ul id="paginacao" class="pagination mb-0"></ul>
                        </nav>
                    </div>

                    <template id="tpl-linha">
                        <tr>
                            <td>
                                <div class="mr-recurso-linha">
                                    <span class="mr-icone-recurso" aria-hidden="true"><i></i></span>
                                    <span
                                        ><strong data-recurso-nome></strong
                                        ><small data-recurso-patrimonio></small
                                    ></span>
                                </div>
                            </td>
                            <td><strong data-responsavel></strong><small data-equipe></small></td>
                            <td data-procedimento></td>
                            <td data-retirada><span data-data></span><small data-hora></small></td>
                            <td data-devolucao><span data-data></span><small data-hora></small></td>
                            <td data-duracao></td>
                            <td data-acao></td>
                        </tr>
                    </template>
                
`;
