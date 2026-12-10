// ============================================================
// login.ts (F-15): entrada no sistema — tela do design 01
// Modo demonstração: identifica o responsável pela matrícula,
// sem autenticação real (ver DEMO.md).
// ============================================================

import { buscarResponsavelPorCredenciais } from '../api/api.js';
import { salvarSessao } from '../util/sessao.js';
import { pegar } from '../util/dom.js';

const container = pegar<HTMLElement>('#conteudo');

document.body.classList.add('mr-login-page');

container.innerHTML = `
  <section class="mr-login" aria-labelledby="titulo-login">
    <div class="mr-login__marca-painel">
      <div class="mr-login__bolha mr-login__bolha--1" aria-hidden="true"></div>
      <div class="mr-login__bolha mr-login__bolha--2" aria-hidden="true"></div>

      <p class="mr-login__marca">
        <span class="mr-logo" aria-hidden="true">
          <i class="bi bi-activity"></i>
        </span>
        <span class="mr-login__marca-nome">MediRoom</span>
      </p>

      <div class="mr-login__chamada">
        <p class="mr-login__headline">
          A sala certa e o equipamento certo, na hora da cirurgia.
        </p>
        <p class="mr-login__texto">
          Veja em tempo real o que está livre, registre retiradas e
          devoluções em segundos e mantenha o histórico pronto para
          auditoria.
        </p>
        <ul class="mr-login__lista">
          <li>
            <i class="bi bi-check-lg" aria-hidden="true"></i>
            Status de salas e equipamentos sempre atualizado
          </li>
          <li>
            <i class="bi bi-check-lg" aria-hidden="true"></i>
            Bloqueio automático de retiradas em conflito
          </li>
          <li>
            <i class="bi bi-check-lg" aria-hidden="true"></i>
            Quem retirou, quando e para qual procedimento
          </li>
        </ul>
      </div>

      <p class="mr-login__projeto">
        Uma iniciativa Johnson &amp; Johnson e Einstein · Projeto 06
      </p>
    </div>

    <div class="mr-login__painel">
      <div class="mr-login__conteudo">
        <h1 id="titulo-login" class="mr-login__titulo">Entrar</h1>
        <p class="mr-login__subtitulo">
          Use sua matrícula ou registro profissional (CRM ou COREN).
        </p>

        <form id="form-login" novalidate>
          <div class="mr-login__campo">
            <label for="credenciais">Matrícula ou registro profissional</label>
            <div class="mr-login__entrada">
              <i class="bi bi-person" aria-hidden="true"></i>
              <input
                id="credenciais"
                name="credenciais"
                type="text"
                placeholder="COREN-SP 123.456"
                autocomplete="username"
                required
                aria-describedby="credenciais-ajuda mensagem-login"
              >
            </div>
            <p class="mr-login__ajuda" id="credenciais-ajuda">
              Exemplos: 004512 · CRM-SP 98.765 · COREN-SP 123.456
            </p>
          </div>

          <div class="mr-login__campo">
            <label for="senha">Senha</label>
            <div class="mr-login__entrada">
              <i class="bi bi-lock" aria-hidden="true"></i>
              <input
                id="senha"
                name="senha"
                type="password"
                placeholder="Digite sua senha"
                autocomplete="current-password"
                required
                aria-describedby="caps-lock mensagem-login"
              >
              <button
                id="alternar-senha"
                class="mr-login__olho"
                type="button"
                aria-label="Mostrar senha"
                aria-pressed="false"
              >
                <i class="bi bi-eye" aria-hidden="true"></i>
              </button>
            </div>

            <div class="mr-login__linha-ajuda">
              <p class="mr-login__caps" id="caps-lock">
                <i class="bi bi-info-circle" aria-hidden="true"></i>
                <span>Caps Lock desativado</span>
              </p>
              <a class="mr-login__link" id="esqueci-senha" href="#">
                Esqueci minha senha
              </a>
            </div>
          </div>

          <p id="mensagem-login" class="mr-login__mensagem" role="alert" aria-live="polite"></p>

          <button class="mr-login__entrar" id="btn-entrar" type="submit">
            <span id="texto-entrar">Entrar no MediRoom</span>
            <i class="bi bi-arrow-right" aria-hidden="true"></i>
          </button>
        </form>

        <div class="mr-login__aviso">
          <i class="bi bi-shield-check" aria-hidden="true"></i>
          <p>
            Acesso restrito a profissionais autorizados. Cada retirada e
            devolução fica registrada com seu nome, data e hora.
          </p>
        </div>

        <p class="mr-login__suporte">
          Problemas para entrar? Suporte de TI - ramal 4040
        </p>
        <p class="mr-login__demonstracao">
          Demonstração sem backend: use a matrícula 12345 (qualquer senha).
        </p>
      </div>
    </div>
  </section>
`;

const formulario = pegar<HTMLFormElement>('#form-login', container);
const campoCredenciais = pegar<HTMLInputElement>('#credenciais', container);
const campoSenha = pegar<HTMLInputElement>('#senha', container);
const botaoMostrarSenha = pegar<HTMLButtonElement>('#alternar-senha', container);
const iconeSenha = pegar<HTMLElement>('#alternar-senha i', container);
const botaoEntrar = pegar<HTMLButtonElement>('#btn-entrar', container);
const textoEntrar = pegar<HTMLElement>('#texto-entrar', container);
const mensagem = pegar<HTMLParagraphElement>('#mensagem-login', container);
const dicaCaps = pegar<HTMLParagraphElement>('#caps-lock', container);
const textoCaps = pegar<HTMLElement>('#caps-lock span', container);
const linkEsqueci = pegar<HTMLAnchorElement>('#esqueci-senha', container);

// Alterna a visualização da senha.
botaoMostrarSenha.addEventListener('click', () => {
  const senhaVisivel = campoSenha.type === 'text';

  campoSenha.type = senhaVisivel ? 'password' : 'text';
  iconeSenha.className = senhaVisivel ? 'bi bi-eye' : 'bi bi-eye-slash';
  botaoMostrarSenha.setAttribute('aria-label', senhaVisivel ? 'Mostrar senha' : 'Ocultar senha');
  botaoMostrarSenha.setAttribute('aria-pressed', String(!senhaVisivel));
  campoSenha.focus();
});

// Aviso de Caps Lock, como no design.
function atualizarCaps(evento: KeyboardEvent | MouseEvent): void {
  if (!('getModifierState' in evento)) {
    return;
  }

  const ativo = evento.getModifierState('CapsLock');

  textoCaps.textContent = ativo ? 'Caps Lock ativado' : 'Caps Lock desativado';
  dicaCaps.classList.toggle('mr-login__caps--ativo', ativo);
}

document.addEventListener('keydown', atualizarCaps);
document.addEventListener('keyup', atualizarCaps);
campoSenha.addEventListener('focus', () => {
  campoSenha.select();
});

// Remove o estado de erro quando a pessoa começa a corrigir os campos.
for (const campo of [campoCredenciais, campoSenha]) {
  campo.addEventListener('input', () => {
    campo.removeAttribute('aria-invalid');
    mensagem.textContent = '';
    mensagem.classList.remove('mr-login__mensagem--sucesso');
  });
}

linkEsqueci.addEventListener('click', (evento) => {
  evento.preventDefault();
  mensagem.classList.remove('mr-login__mensagem--sucesso');
  mensagem.textContent = 'Fale com o Suporte de TI (ramal 4040) para redefinir a senha.';
  campoSenha.focus();
});

function falhar(texto: string, campo: HTMLInputElement): void {
  mensagem.textContent = texto;
  campo.setAttribute('aria-invalid', 'true');
  campo.focus();
}

// Valida os campos e identifica o responsável pela matrícula.
formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  void entrar();
});

async function entrar(): Promise<void> {
  mensagem.textContent = '';
  mensagem.classList.remove('mr-login__mensagem--sucesso');

  const credenciais = campoCredenciais.value.trim();
  const senha = campoSenha.value;

  campoCredenciais.removeAttribute('aria-invalid');
  campoSenha.removeAttribute('aria-invalid');

  if (!credenciais) {
    falhar('Informe sua matrícula ou registro profissional.', campoCredenciais);
    return;
  }

  if (!senha.trim()) {
    falhar('Informe sua senha para continuar.', campoSenha);
    return;
  }

  botaoEntrar.disabled = true;
  textoEntrar.textContent = 'Verificando...';

  try {
    const responsavel = await buscarResponsavelPorCredenciais(credenciais);

    if (!responsavel) {
      falhar(
        'Matrícula ou registro não encontrado. Confira os dados ou procure o administrador.',
        campoCredenciais
      );
      return;
    }

    salvarSessao(responsavel);
    window.location.replace('index.html');
  } catch (erro) {
    mensagem.textContent = erro instanceof Error
      ? erro.message
      : 'Não foi possível acessar o sistema. Tente novamente.';
  } finally {
    botaoEntrar.disabled = false;
    textoEntrar.textContent = 'Entrar no MediRoom';
  }
}
