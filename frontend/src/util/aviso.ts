import { pegar } from './dom.js';

export interface AcaoAviso {
  rotulo: string;
  executar: () => Promise<void>;
}

export interface OpcoesAviso {
  titulo?: string;
  duracao?: number;
  acao?: AcaoAviso;
}

const DURACAO_PADRAO = 5000;

export function avisar(
  mensagem: string,
  tipo: 'sucesso' | 'erro' = 'sucesso',
  opcoes: OpcoesAviso = {}
): void {
  const duracao = opcoes.duracao ?? DURACAO_PADRAO;
  const container = pegar<HTMLElement>('#avisos');

  // O desfazer é uma ação única: o aviso mais recente substitui o anterior.
  if (opcoes.acao) {
    container.querySelectorAll<HTMLElement>('.mr-toast-com-acao').forEach((antigo) => {
      const instancia = bootstrap.Toast.getInstance(antigo);

      if (instancia) {
        instancia.hide();
      } else {
        antigo.remove();
      }
    });
  }

  const toast = document.createElement('div');
  toast.className = `toast mr-toast mr-toast-${tipo}`;
  if (opcoes.acao) {
    toast.classList.add('mr-toast-com-acao');
  }
  toast.setAttribute('role', tipo === 'erro' ? 'alert' : 'status');
  toast.setAttribute('aria-atomic', 'true');

  const corpo = document.createElement('div');
  corpo.className = 'toast-body mr-toast-corpo';

  const icone = document.createElement('i');
  icone.className = `bi ${
    tipo === 'erro' ? 'bi-exclamation-circle' : 'bi-check-circle'
  } mr-toast-icone`;
  icone.setAttribute('aria-hidden', 'true');

  const texto = document.createElement('div');
  texto.className = 'mr-toast-texto';

  if (opcoes.titulo) {
    const titulo = document.createElement('strong');
    titulo.className = 'mr-toast-titulo';
    titulo.textContent = opcoes.titulo;

    const detalhe = document.createElement('span');
    detalhe.className = 'mr-toast-detalhe';
    detalhe.textContent = mensagem;

    texto.append(titulo, detalhe);
  } else {
    texto.textContent = mensagem;
  }

  corpo.append(icone, texto);

  const botaoAcao = opcoes.acao ? document.createElement('button') : null;

  if (botaoAcao && opcoes.acao) {
    botaoAcao.type = 'button';
    botaoAcao.className = 'mr-toast-acao';
    botaoAcao.textContent = opcoes.acao.rotulo;
    corpo.append(botaoAcao);
  }

  const fechar = document.createElement('button');
  fechar.type = 'button';
  fechar.className = 'mr-toast-fechar';
  fechar.setAttribute('aria-label', 'Fechar aviso');

  const iconeFechar = document.createElement('i');
  iconeFechar.className = 'bi bi-x-lg';
  iconeFechar.setAttribute('aria-hidden', 'true');
  fechar.append(iconeFechar);

  const progresso = document.createElement('div');
  progresso.className = 'mr-toast-progresso';
  progresso.setAttribute('aria-hidden', 'true');

  const barra = document.createElement('span');
  barra.style.animationDuration = `${duracao}ms`;
  progresso.append(barra);

  corpo.append(fechar);
  toast.append(corpo, progresso);
  container.append(toast);

  const instancia = bootstrap.Toast.getOrCreateInstance(toast, { autohide: false });

  let restante = duracao;
  let inicio = 0;
  let timer: number | null = null;
  let pausado = false;
  let sobre = false;
  let focado = false;

  const pararTimer = (): void => {
    if (timer !== null) {
      window.clearTimeout(timer);
      timer = null;
    }
  };

  const iniciarTimer = (): void => {
    inicio = Date.now();
    timer = window.setTimeout(() => instancia.hide(), restante);
  };

  const pausar = (): void => {
    if (pausado || botaoAcao?.disabled) {
      return;
    }

    pausado = true;
    pararTimer();

    if (inicio > 0) {
      restante -= Date.now() - inicio;
    }

    toast.classList.add('mr-toast-pausado');
    barra.style.animationPlayState = 'paused';
  };

  const retomar = (): void => {
    if (!pausado || botaoAcao?.disabled) {
      return;
    }

    pausado = false;
    toast.classList.remove('mr-toast-pausado');
    barra.style.animationPlayState = 'running';

    if (restante > 0) {
      iniciarTimer();
    } else {
      instancia.hide();
    }
  };

  toast.addEventListener('mouseenter', () => {
    sobre = true;
    pausar();
  });

  toast.addEventListener('mouseleave', () => {
    sobre = false;
    if (!focado) {
      retomar();
    }
  });

  toast.addEventListener('focusin', () => {
    focado = true;
    pausar();
  });

  toast.addEventListener('focusout', (evento) => {
    if (!toast.contains(evento.relatedTarget as Node | null)) {
      focado = false;
      if (!sobre) {
        retomar();
      }
    }
  });

  fechar.addEventListener('click', () => instancia.hide());

  if (botaoAcao && opcoes.acao) {
    const acao = opcoes.acao;

    botaoAcao.addEventListener('click', () => {
      if (botaoAcao.disabled) {
        return;
      }

      pausar();
      botaoAcao.disabled = true;
      botaoAcao.textContent = 'Desfazendo...';
      toast.setAttribute('aria-busy', 'true');

      void acao
        .executar()
        .catch(() => {
          avisar('Não foi possível concluir a ação. Tente de novo.', 'erro');
        })
        .finally(() => instancia.hide());
    });
  }

  toast.addEventListener('hidden.bs.toast', () => {
    pararTimer();
    toast.remove();
  });

  instancia.show();
  iniciarTimer();
}
