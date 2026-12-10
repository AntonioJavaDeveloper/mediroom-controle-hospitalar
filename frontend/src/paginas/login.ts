
import { buscarResponsavelPorCredenciais } from '../api/api.js';
import { salvarSessao } from '../util/sessao.js';
import { pegar } from '../util/dom.js';

const container = pegar<HTMLElement>('#conteudo');

document.body.classList.add('mr-login-page');

container.innerHTML = `
  <section class="mr-login" aria-labelledby="titulo-login">
    <div class="mr-login__card">
      <div class="mr-login__marca" aria-hidden="true">MediRoom</div>

      <p class="mr-login__apoio">Gestão hospitalar</p>

      <h1 id="titulo-login">Bem-vinda(o)!</h1>
      <p class="mr-login__descricao">
        Entre com suas credenciais para acessar o sistema.
      </p>

      <form id="form-login" novalidate>
        <div class="mr-login__campo">
          <label for="credenciais">
            Matrícula ou registro profissional
          </label>
          <input
            id="credenciais"
            name="credenciais"
            type="text"
            placeholder="Digite sua matrícula ou registro"
            autocomplete="username"
            required
            aria-describedby="mensagem-login"
          >
        </div>

        <div class="mr-login__campo">
          <label for="senha">Senha</label>

          <div class="mr-login__senha">
            <input
              id="senha"
              name="senha"
              type="password"
              placeholder="Digite sua senha"
              autocomplete="current-password"
              required
              aria-describedby="mensagem-login"
            >

            <button
              id="alternar-senha"
              class="mr-login__mostrar-senha"
              type="button"
              aria-label="Mostrar senha"
              aria-pressed="false"
            >
              Mostrar
            </button>
          </div>
        </div>

        <p
          id="mensagem-login"
          class="mr-login__mensagem"
          role="alert"
          aria-live="polite"
        ></p>

        <button
          class="mr-login__entrar"
          id="btn-entrar"
          type="submit"
        >
          Entrar
        </button>
      </form>
    </div>

    <footer class="mr-login__rodape">
      Uma iniciativa Johnson &amp; Johnson e Einstein
    </footer>
  </section>
`;

const formulario = pegar<HTMLFormElement>('#form-login', container);
const campoCredenciais = pegar<HTMLInputElement>('#credenciais', container);
const campoSenha = pegar<HTMLInputElement>('#senha', container);
const botaoMostrarSenha = pegar<HTMLButtonElement>('#alternar-senha', container);
const botaoEntrar = pegar<HTMLButtonElement>('#btn-entrar', container);
const mensagem = pegar<HTMLParagraphElement>('#mensagem-login', container);

// Alterna a visualização da senha.
botaoMostrarSenha.addEventListener('click', () => {
  const senhaVisivel = campoSenha.type === 'text';

  campoSenha.type = senhaVisivel ? 'password' : 'text';
  botaoMostrarSenha.textContent = senhaVisivel ? 'Mostrar' : 'Ocultar';
  botaoMostrarSenha.setAttribute(
    'aria-label',
    senhaVisivel ? 'Mostrar senha' : 'Ocultar senha'
  );
  botaoMostrarSenha.setAttribute(
    'aria-pressed',
    String(!senhaVisivel)
  );
});

// Remove o estado de erro quando a pessoa começa a corrigir os campos.
for (const campo of [campoCredenciais, campoSenha]) {
  campo.addEventListener('input', () => {
    campo.removeAttribute('aria-invalid');
    mensagem.textContent = '';
  });
}

// Valida os campos e identifica o responsável pela matrícula.
formulario.addEventListener('submit', async (evento: SubmitEvent) => {
  evento.preventDefault();

  mensagem.textContent = '';

  const credenciais = campoCredenciais.value.trim();
  const senha = campoSenha.value;

  campoCredenciais.removeAttribute('aria-invalid');
  campoSenha.removeAttribute('aria-invalid');

  if (!credenciais || !senha.trim()) {
    mensagem.textContent = 'Preencha a matrícula e a senha para continuar.';

    if (!credenciais) {
      campoCredenciais.setAttribute('aria-invalid', 'true');
      campoCredenciais.focus();
    } else {
      campoSenha.setAttribute('aria-invalid', 'true');
      campoSenha.focus();
    }

    return;
  }

  botaoEntrar.disabled = true;
  botaoEntrar.textContent = 'Verificando...';

  try {
    const responsavel = await buscarResponsavelPorCredenciais(credenciais);

    if (!responsavel) {
      mensagem.textContent =
        'Matrícula ou registro não encontrado. Verifique seus dados ou procure o administrador.';

      campoCredenciais.setAttribute('aria-invalid', 'true');
      campoCredenciais.focus();
      return;
    }

    salvarSessao(responsavel);

    window.location.href = 'index.html';
  } catch (erro) {
    mensagem.textContent = erro instanceof Error
      ? erro.message
      : 'Não foi possível acessar o sistema. Tente novamente.';
  } finally {
    botaoEntrar.disabled = false;
    botaoEntrar.textContent = 'Entrar';
  }
});
