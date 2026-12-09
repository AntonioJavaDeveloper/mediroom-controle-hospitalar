// ============================================================
// gaveta-retirada.ts: gaveta (offcanvas) de retirada em um só lugar
// Ela é injetada na página quando ainda não existe, assim o botão
// "Nova retirada" da barra superior funciona em qualquer tela.
// ============================================================

const HTML = `
  <div class="offcanvas offcanvas-end mr-gaveta" tabindex="-1" id="gaveta-retirada"
       aria-labelledby="gaveta-retirada-titulo" aria-describedby="gaveta-retirada-subtitulo">
    <div class="offcanvas-header mr-gaveta-topo">
      <div class="mr-gaveta-titulos">
        <h2 class="offcanvas-title mr-gaveta-titulo" id="gaveta-retirada-titulo">Registrar retirada</h2>
        <p class="mr-gaveta-subtitulo" id="gaveta-retirada-subtitulo">
          O equipamento ficará indisponível até a devolução.
        </p>
      </div>
      <button type="button" class="mr-gaveta-fechar" data-bs-dismiss="offcanvas" aria-label="Fechar">
        <i class="bi bi-x-lg" aria-hidden="true"></i>
      </button>
    </div>

    <form id="form-retirada" class="mr-gaveta-form" novalidate>
      <div class="offcanvas-body mr-gaveta-corpo">
        <!-- F-07: conflito (design 05 · Bloqueio de conflito) -->
        <div class="mr-conflito" id="retirada-conflito" hidden>
          <div class="mr-conflito-alerta" id="retirada-conflito-alerta" role="alert" tabindex="-1">
            <i class="bi bi-lock mr-conflito-alerta-icone" aria-hidden="true"></i>
            <div class="mr-conflito-alerta-texto">
              <p class="mr-conflito-alerta-titulo" id="retirada-conflito-titulo"></p>
              <p class="mr-conflito-alerta-explicacao" id="retirada-conflito-explicacao"></p>
            </div>
          </div>

          <section class="mr-conflito-auditoria" id="retirada-conflito-auditoria"
                   aria-labelledby="retirada-conflito-quem" hidden>
            <div class="mr-conflito-auditoria-topo">
              <h3 class="mr-conflito-rotulo" id="retirada-conflito-quem">
                <i class="bi bi-shield-lock" aria-hidden="true"></i>
                <span id="retirada-conflito-quem-texto">Quem está com o equipamento</span>
              </h3>
              <p class="mr-conflito-movimentacao" id="retirada-conflito-movimentacao"></p>
            </div>

            <div class="mr-conflito-pessoa">
              <span class="mr-conflito-avatar" id="retirada-conflito-avatar" aria-hidden="true"></span>
              <div class="mr-conflito-pessoa-texto">
                <p class="mr-conflito-pessoa-nome" id="retirada-conflito-responsavel"></p>
                <p class="mr-conflito-pessoa-setor" id="retirada-conflito-setor"></p>
              </div>
              <span class="mr-badge mr-badge-uso mr-badge-dot">Em uso</span>
            </div>

            <dl class="mr-conflito-dados">
              <div class="mr-conflito-dado">
                <dt>Procedimento</dt>
                <dd id="retirada-conflito-procedimento"></dd>
              </div>
              <div class="mr-conflito-dado">
                <dt>Retirado em</dt>
                <dd id="retirada-conflito-retirada"></dd>
              </div>
              <div class="mr-conflito-dado">
                <dt>Tempo em uso</dt>
                <dd id="retirada-conflito-tempo"></dd>
              </div>
              <div class="mr-conflito-dado">
                <dt>Devolução</dt>
                <dd class="mr-conflito-nao-registrada">Não registrada</dd>
              </div>
            </dl>
          </section>

          <section class="mr-conflito-alternativas" aria-labelledby="retirada-conflito-disponiveis">
            <h3 class="mr-conflito-subtitulo" id="retirada-conflito-disponiveis">Disponíveis agora</h3>
            <p class="mr-conflito-ajuda">
              Sua equipe e o procedimento já preenchidos serão mantidos.
            </p>

            <div class="mr-conflito-lista" id="retirada-conflito-lista"></div>
            <p class="mr-conflito-vazio" id="retirada-conflito-vazio" hidden></p>
          </section>
        </div>

        <div class="mr-gaveta-resumo-erro" id="retirada-resumo-erro" role="alert" hidden>
          <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
          <p id="retirada-resumo-erro-texto"></p>
        </div>

        <div class="mr-gaveta-campo mr-gaveta-campo-recurso">
          <label for="retirada-recurso" id="retirada-recurso-rotulo" class="form-label" hidden>Ativo</label>
          <div class="mr-gaveta-recurso">
            <span class="mr-gaveta-recurso-icone" aria-hidden="true">
              <i class="bi bi-box-seam" id="retirada-icone"></i>
            </span>
            <div class="mr-gaveta-recurso-texto">
              <select id="retirada-recurso" class="mr-gaveta-recurso-select"
                      aria-label="Ativo para retirada" hidden></select>
              <div id="retirada-recurso-detalhes">
                <p class="mr-gaveta-recurso-nome" id="retirada-nome"></p>
                <p class="mr-gaveta-recurso-meta">
                  <span id="retirada-patrimonio"></span>
                  <span class="mr-badge mr-badge-livre mr-badge-dot" id="retirada-status">Disponível</span>
                </p>
              </div>
            </div>
            <button type="button" class="mr-gaveta-trocar" id="retirada-trocar">Trocar</button>
          </div>
          <p class="mr-gaveta-erro" id="retirada-recurso-erro" role="alert" hidden>
            <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
            <span></span>
          </p>
        </div>

        <div class="mr-gaveta-campo">
          <label for="responsavel" class="form-label">
            <span class="mr-gaveta-rotulo-longo">Responsável pela retirada</span>
            <span class="mr-gaveta-rotulo-mobile">Responsável</span>
          </label>
          <div class="mr-gaveta-entrada mr-gaveta-entrada-avatar">
            <span class="mr-gaveta-avatar" id="responsavel-avatar" aria-hidden="true">AR</span>
            <select id="responsavel" name="responsavel" class="form-select mr-gaveta-select"
                    required aria-describedby="responsavel-ajuda responsavel-erro">
              <option value="">Selecione o responsável</option>
            </select>
            <i class="bi bi-chevron-down mr-gaveta-chevron" aria-hidden="true"></i>
          </div>
          <p class="mr-gaveta-ajuda" id="responsavel-ajuda">
            Selecione quem está retirando o ativo.
          </p>
          <p class="mr-gaveta-erro" id="responsavel-erro" role="alert" hidden>
            <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
            <span></span>
          </p>
        </div>

        <div class="mr-gaveta-campo">
          <label for="equipe" class="form-label">Equipe solicitante</label>
          <div class="mr-gaveta-entrada mr-gaveta-entrada-icone">
            <i class="bi bi-people mr-gaveta-icone" aria-hidden="true"></i>
            <select id="equipe" name="equipe" class="form-select mr-gaveta-select"
                    required aria-describedby="equipe-erro">
              <option value="">Selecione a equipe</option>
              <option value="UTI Adulto · Equipe B">UTI Adulto · Equipe B</option>
              <option value="Emergência">Emergência</option>
              <option value="Cardiologia">Cardiologia</option>
              <option value="Neurocirurgia">Neurocirurgia</option>
            </select>
            <i class="bi bi-chevron-down mr-gaveta-chevron" aria-hidden="true"></i>
          </div>
          <p class="mr-gaveta-erro" id="equipe-erro" role="alert" hidden>
            <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
            <span></span>
          </p>
        </div>

        <div class="mr-gaveta-campo">
          <label for="procedimento" class="form-label">Procedimento</label>
          <div class="mr-gaveta-entrada">
            <i class="bi bi-clipboard mr-gaveta-icone" aria-hidden="true"></i>
            <input type="text" id="procedimento" name="procedimento" class="form-control"
                   placeholder="Ex.: cardioversão elétrica" required
                   aria-describedby="procedimento-erro">
          </div>
          <p class="mr-gaveta-erro" id="procedimento-erro" role="alert" hidden>
            <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
            <span></span>
          </p>
        </div>

        <div class="mr-gaveta-campo">
          <label for="observacao" class="form-label">
            Observação <span class="mr-gaveta-opcional">(opcional)</span>
          </label>
          <div class="mr-gaveta-entrada mr-gaveta-entrada-texto">
            <textarea id="observacao" name="observacao" class="form-control" rows="3"
                      placeholder="Ex.: levar para o leito 12 da UTI"></textarea>
          </div>
        </div>

        <div class="mr-gaveta-registro">
          <i class="bi bi-clock" aria-hidden="true"></i>
          <p>
            Data e hora da retirada são registradas automaticamente ao confirmar:
            <span id="retirada-data-hora">—</span>.
          </p>
        </div>
      </div>

      <div class="mr-gaveta-rodape mr-gaveta-rodape-normal">
        <p class="mr-gaveta-esc">Esc para cancelar</p>

        <p class="mr-gaveta-registro-mobile">
          <i class="bi bi-clock" aria-hidden="true"></i>
          <span>
            Data e hora registradas ao confirmar
            (<span id="retirada-hora">--:--</span>)
          </span>
        </p>

        <div class="mr-gaveta-botoes">
          <button type="button" class="btn mr-gaveta-btn-cancelar" data-bs-dismiss="offcanvas">
            Cancelar
          </button>
          <button type="submit" id="btn-confirmar" class="btn btn-primary mr-gaveta-btn-confirmar">
            <span class="spinner-border spinner-border-sm" id="retirada-spinner"
                  aria-hidden="true" hidden></span>
            <i class="bi bi-arrow-up-right" id="retirada-icone-confirmar" aria-hidden="true"></i>
            <span id="retirada-texto-confirmar">Confirmar retirada</span>
          </button>
        </div>
      </div>

      <div class="mr-gaveta-rodape mr-gaveta-rodape-conflito" id="retirada-conflito-rodape" hidden>
        <div class="mr-gaveta-botoes">
          <button type="button" class="btn mr-gaveta-btn-cancelar" data-bs-dismiss="offcanvas">
            Voltar ao painel
          </button>
        </div>
      </div>
    </form>
  </div>
`;

if (document.getElementById('gaveta-retirada') === null) {
  document.body.insertAdjacentHTML('beforeend', HTML);
}
