// ============================================================
// html-confirmacao.ts: markup do modal de confirmação em um só lugar
// Injetado na página quando ainda não existe, para que qualquer tela
// possa usar o confirmarAcao sem repetir esse bloco em cada .html.
// ============================================================

const HTML = `
  <div class="modal fade mr-confirmacao" id="modal-confirmacao" tabindex="-1"
       data-bs-backdrop="static"
       aria-labelledby="confirmacao-titulo" aria-describedby="confirmacao-subtitulo"
       aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">

        <!-- Etapa 1: conferência dos dados -->
        <div class="modal-body mr-confirmacao-corpo" data-etapa="confirmar">
          <span class="mr-confirmacao-icone" aria-hidden="true">
            <i class="bi bi-arrow-up-right" id="confirmacao-icone"></i>
          </span>

          <h2 class="mr-confirmacao-titulo" id="confirmacao-titulo">Confirmar?</h2>
          <p class="mr-confirmacao-subtitulo" id="confirmacao-subtitulo"></p>

          <div class="mr-confirmacao-pessoa" id="confirmacao-destaque">
            <span class="mr-gaveta-avatar mr-confirmacao-avatar" id="confirmacao-avatar" aria-hidden="true"></span>
            <span class="mr-confirmacao-destaque-icone" id="confirmacao-destaque-icone"
                  aria-hidden="true" hidden><i class="bi bi-box-seam"></i></span>
            <div>
              <strong id="confirmacao-destaque-titulo"></strong>
              <span id="confirmacao-destaque-meta"></span>
            </div>
          </div>

          <dl class="mr-confirmacao-lista" id="confirmacao-linhas"></dl>

          <p class="mr-confirmacao-aviso">
            <i class="bi bi-info-circle" aria-hidden="true"></i>
            <span id="confirmacao-aviso"></span>
          </p>
        </div>

        <div class="modal-footer mr-confirmacao-rodape" data-etapa="confirmar">
          <button type="button" class="btn mr-confirmacao-cancelar" data-conf-cancelar>
            Voltar
          </button>
          <button type="button" class="btn btn-primary mr-confirmacao-ok" data-conf-ok>
            <span class="spinner-border spinner-border-sm" data-conf-spinner aria-hidden="true" hidden></span>
            <i class="bi bi-check-lg" data-conf-icone aria-hidden="true"></i>
            <span data-conf-texto>Confirmar</span>
          </button>
        </div>

        <!-- Etapa 2: sucesso, com o visto desenhado -->
        <div class="modal-body mr-confirmacao-sucesso" data-etapa="sucesso" hidden>
          <svg class="mr-visto" viewBox="0 0 52 52" aria-hidden="true">
            <circle class="mr-visto-circulo" cx="26" cy="26" r="24" pathLength="100"></circle>
            <path class="mr-visto-marca" d="M14 27 l8 8 l16 -16" pathLength="100"></path>
          </svg>

          <h2 class="mr-confirmacao-titulo" id="confirmacao-sucesso-titulo" tabindex="-1"></h2>
          <p class="mr-confirmacao-hora" id="confirmacao-sucesso-hora"></p>
          <p class="mr-confirmacao-subtitulo" id="confirmacao-sucesso-texto"></p>

          <button type="button" class="btn mr-confirmacao-cancelar" data-conf-fechar>
            Concluir
          </button>
        </div>

        <!-- Etapa 3: falha/conflito, com o X desenhado -->
        <div class="modal-body mr-confirmacao-erro" data-etapa="erro" hidden>
          <svg class="mr-erro" viewBox="0 0 52 52" aria-hidden="true">
            <circle class="mr-erro-circulo" cx="26" cy="26" r="24" pathLength="100"></circle>
            <path class="mr-erro-marca" d="M18 18 l16 16 M34 18 l-16 16" pathLength="100"></path>
          </svg>

          <h2 class="mr-confirmacao-titulo" id="confirmacao-erro-titulo" tabindex="-1"></h2>
          <p class="mr-confirmacao-subtitulo" id="confirmacao-erro-texto"></p>

          <button type="button" class="btn mr-confirmacao-cancelar" data-conf-fechar>
            Voltar e corrigir
          </button>
        </div>

      </div>
    </div>
  </div>
`;

if (document.getElementById('modal-confirmacao') === null) {
  document.body.insertAdjacentHTML('beforeend', HTML);
}
