// ============================================================
// cadastro-html.ts: HTML da tela de Cadastrar ativo
// Antes esse bloco ficava no cadastro.html. Agora a tela e montada
// dentro de #conteudo pelo cadastro.ts (funcao montar).
// E so marcacao estatica: nao ha dado de usuario aqui.
// ============================================================

export const TEMPLATE_CADASTRO = String.raw`
        <nav class="mr-breadcrumb" aria-label="breadcrumb">
          <ol class="breadcrumb">
            <li class="breadcrumb-item">Gestão</li>
            <li class="breadcrumb-item active" aria-current="page">Cadastrar ativo</li>
          </ol>
        </nav>

        <div class="mr-page-head">
          <h1>Cadastrar ativo</h1>
          <p>Inclua salas cirúrgicas e equipamentos para que as equipes possam reservá-los e retirá-los.</p>
        </div>

        <div class="mr-cadastro-grade">
          <section aria-labelledby="titulo-form">
            <h2 class="visually-hidden" id="titulo-form">Dados do ativo</h2>

            <form id="form-cadastro" class="mr-card mr-cadastro-form" novalidate>

              <fieldset class="mb-4">
                <legend class="mr-rotulo-campo">Tipo de ativo</legend>
                <div class="mr-tipos">
                  <div>
                    <input type="radio" class="btn-check" name="tipo" id="tipo-sala" value="sala" checked>
                    <label class="mr-tipo" for="tipo-sala">
                      <span class="mr-tipo-icone" aria-hidden="true"><i class="bi bi-door-open"></i></span>
                      <span class="mr-tipo-texto">
                        <strong>Sala cirúrgica</strong>
                        <small>Centros cirúrgicos e salas de procedimento</small>
                      </span>
                      <i class="bi bi-circle mr-tipo-off" aria-hidden="true"></i>
                      <i class="bi bi-check-circle-fill mr-tipo-on" aria-hidden="true"></i>
                    </label>
                  </div>
                  <div>
                    <input type="radio" class="btn-check" name="tipo" id="tipo-equipamento" value="equipamento">
                    <label class="mr-tipo" for="tipo-equipamento">
                      <span class="mr-tipo-icone" aria-hidden="true"><i class="bi bi-box-seam"></i></span>
                      <span class="mr-tipo-texto">
                        <strong>Equipamento</strong>
                        <small>Portáteis: desfibriladores, ultrassons, monitores</small>
                      </span>
                      <i class="bi bi-circle mr-tipo-off" aria-hidden="true"></i>
                      <i class="bi bi-check-circle-fill mr-tipo-on" aria-hidden="true"></i>
                    </label>
                  </div>
                </div>
              </fieldset>

              <div class="mr-campo">
                <label for="nome" class="form-label">Nome do ativo</label>
                <div class="mr-entrada">
                  <input type="text" id="nome" name="nome" class="form-control" required
                         aria-describedby="nome-ajuda nome-erro">
                  <i class="bi bi-exclamation-triangle mr-entrada-alerta" aria-hidden="true"></i>
                </div>
                <p id="nome-ajuda" class="mr-form-ajuda">
                  Como as equipes reconhecem o recurso. Ex.: Sala Cirúrgica 09, Ultrassom Portátil 04.
                </p>
                <p class="mr-form-erro">
                  <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
                  <span id="nome-erro"></span>
                </p>
              </div>

              <div class="mr-campo">
                <label for="patrimonio" class="form-label">Código de patrimônio</label>
                <div class="mr-entrada">
                  <span id="patrimonio-prefixo" class="mr-entrada-prefixo" aria-hidden="true">PAT-SC-</span>
                  <input type="text" id="patrimonio" name="patrimonio" class="form-control" required
                         autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="10" placeholder="000"
                         aria-describedby="patrimonio-ajuda patrimonio-erro">
                  <i class="bi bi-exclamation-triangle mr-entrada-alerta" aria-hidden="true"></i>
                </div>
                <p class="mr-form-erro">
                  <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
                  <span id="patrimonio-erro"></span>
                </p>
                <button type="button" id="btn-sugestao" hidden>
                  <i class="bi bi-check-circle" aria-hidden="true"></i>
                  <span id="btn-sugestao-texto"></span>
                </button>
              </div>

              <p id="cadastro-mensagem" role="alert"></p>

              <div class="mr-form-acoes">
                <a href="#/painel" class="btn mr-btn-limpar">Cancelar</a>
                <button type="submit" id="btn-cadastrar" class="btn btn-primary mr-btn-cadastrar">
                  <i class="bi bi-check-lg" aria-hidden="true"></i>
                  Cadastrar ativo
                </button>
              </div>
            </form>
          </section>

          <aside class="mr-cadastro-previa" aria-labelledby="titulo-previa">
            <h2 class="mr-sobretitulo" id="titulo-previa">Pré-visualização</h2>
            <p class="mr-previa-titulo">Assim o ativo aparecerá no painel</p>
            <div id="previa"></div>
            <p id="patrimonio-ajuda" class="mr-nota mt-3 mb-0">
              <i class="bi bi-info-circle" aria-hidden="true"></i>
              <span>O prefixo do patrimônio é definido pelo tipo do ativo: PAT-SC- para salas e PAT-EQ- para equipamentos. Depois do prefixo, digite até 10 letras ou números.</span>
            </p>
          </aside>
        </div>
      
`;
