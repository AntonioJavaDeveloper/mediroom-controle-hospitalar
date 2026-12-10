// ============================================================
// responsaveis-html.ts: HTML da tela de Responsaveis
// Antes esse bloco ficava no responsaveis.html. Agora a tela e montada
// dentro de #conteudo pelo responsaveis.ts (funcao montar).
// E so marcacao estatica: nao ha dado de usuario aqui.
// ============================================================

export const TEMPLATE_RESPONSAVEIS = String.raw`
        <nav aria-label="breadcrumb" class="mr-breadcrumb">
          <ol class="breadcrumb mb-2">
            <li class="breadcrumb-item">Gestão</li>
            <li class="breadcrumb-item active" aria-current="page">Responsáveis</li>
          </ol>
        </nav>

        <header class="mr-page-head">
          <h1 id="titulo-responsaveis">Responsáveis</h1>
          <p>Cadastre quem pode retirar e devolver os recursos.</p>
        </header>

        <div class="mr-responsaveis">
          <section class="mr-card mr-responsaveis-form" aria-labelledby="titulo-form-responsavel">
            <div class="mr-form-topo">
              <h2 id="titulo-form-responsavel">Novo responsável</h2>
              <p>Depois de cadastrado, ele aparece na retirada.</p>
            </div>

            <form id="form-responsavel" novalidate>
              <div class="mr-campo">
                <label for="responsavel-nome" class="form-label">Nome completo</label>
                <input type="text" id="responsavel-nome" name="nome" class="form-control"
                       placeholder="Ex.: Dra. Camila Torres" autocomplete="name"
                       required aria-describedby="responsavel-nome-erro">
                <p class="mr-form-erro" id="responsavel-nome-erro" role="alert" hidden>
                  <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
                  <span></span>
                </p>
              </div>

              <div class="mr-campo">
                <label for="responsavel-credenciais" class="form-label">Credenciais</label>
                <input type="text" id="responsavel-credenciais" name="credenciais" class="form-control"
                       placeholder="Ex.: CRM-SP 112.358" autocomplete="off"
                       required aria-describedby="responsavel-credenciais-ajuda responsavel-credenciais-erro">
                <p class="mr-form-ajuda" id="responsavel-credenciais-ajuda">
                  Registro do conselho (CRM, COREN etc.). Não pode repetir.
                </p>
                <p class="mr-form-erro" id="responsavel-credenciais-erro" role="alert" hidden>
                  <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
                  <span></span>
                </p>
              </div>

              <div class="mr-campo">
                <label for="responsavel-setor" class="form-label">Setor</label>
                <input type="text" id="responsavel-setor" name="setor" class="form-control"
                       placeholder="Ex.: Emergência" list="setores-sugeridos"
                       autocomplete="off" required aria-describedby="responsavel-setor-erro">
                <datalist id="setores-sugeridos">
                  <option value="Cardiologia"></option>
                  <option value="Centro Cirúrgico"></option>
                  <option value="Emergência"></option>
                  <option value="Ginecologia"></option>
                  <option value="Neurocirurgia"></option>
                  <option value="Obstetrícia"></option>
                  <option value="Ortopedia"></option>
                  <option value="Pediatria"></option>
                  <option value="UTI Adulto"></option>
                </datalist>
                <p class="mr-form-erro" id="responsavel-setor-erro" role="alert" hidden>
                  <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
                  <span></span>
                </p>
              </div>

              <div class="mr-form-acoes">
                <button type="reset" id="btn-limpar-responsavel" class="btn mr-btn-limpar">
                  Limpar
                </button>
                <button type="submit" id="btn-cadastrar-responsavel" class="btn btn-primary mr-btn-cadastrar">
                  <span class="spinner-border spinner-border-sm" id="responsavel-spinner"
                        aria-hidden="true" hidden></span>
                  <i class="bi bi-check-lg" id="responsavel-icone" aria-hidden="true"></i>
                  <span id="responsavel-texto-btn">Cadastrar responsável</span>
                </button>
              </div>
            </form>
          </section>

          <section class="mr-card mr-responsaveis-lista" aria-labelledby="titulo-lista-responsaveis">
            <div class="mr-lista-topo">
              <div>
                <h2 id="titulo-lista-responsaveis">Quem já pode retirar</h2>
                <p id="contagem-responsaveis" class="mb-0" aria-live="polite"></p>
              </div>
            </div>

            <div class="mr-campo mr-campo-busca">
              <label for="busca-responsaveis" class="form-label">Buscar</label>
              <div class="mr-busca-filtro">
                <i class="bi bi-search" aria-hidden="true"></i>
                <input type="search" id="busca-responsaveis" class="form-control"
                       placeholder="Nome, credenciais ou setor">
              </div>
            </div>

            <div class="table-responsive mr-tabela-scroll-x">
              <table class="table mr-tabela-responsaveis">
                <caption class="visually-hidden">Responsáveis cadastrados</caption>
                <thead>
                  <tr>
                    <th scope="col">Responsável</th>
                    <th scope="col">Credenciais</th>
                    <th scope="col">Setor</th>
                  </tr>
                </thead>
                <tbody id="corpo-responsaveis"></tbody>
              </table>
            </div>

            <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-3">
              <p id="texto-paginacao-responsaveis" class="mb-0" aria-live="polite"></p>
              <nav id="paginacao-responsaveis-nav" aria-label="Paginação de responsáveis" hidden>
                <ul id="paginacao-responsaveis" class="pagination mb-0"></ul>
              </nav>
            </div>

            <p class="mr-lista-vazia" id="responsaveis-vazio" hidden></p>
          </section>
        </div>
      
`;
