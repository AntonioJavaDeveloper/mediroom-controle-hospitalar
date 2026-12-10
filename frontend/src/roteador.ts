// ============================================================
// roteador.ts — o "cérebro" do app de página única (SPA)
//
// Só existe um index.html. O que muda quando você clica no menu é o
// conteúdo de <main id="conteudo">. O menu lateral e a barra superior
// são montados UMA vez e nunca são recriados (por isso não piscam).
//
// A rota fica no final do endereço, depois do "#":
//   #/painel          -> tela de Painel
//   #/movimentacoes   -> Histórico de movimentações
//   #/cadastro        -> Cadastrar ativo
//   #/responsaveis    -> Responsáveis
// ============================================================

import { montarLayout, marcarPaginaAtiva, atualizarBarraSuperior } from './componentes/layout.js';
import type { Pagina } from './componentes/layout.js';
import { pegar } from './util/dom.js';
import * as painel from './paginas/painel.js';
import * as historico from './paginas/historico.js';
import * as cadastro from './paginas/cadastro.js';
import * as responsaveis from './paginas/responsaveis.js';

// Toda tela segue o mesmo formato: montar(container) e desmontar().
interface Rota {
  id: Pagina;                                      // qual item do menu destacar
  titulo: string;                                  // título da aba do navegador
  classe: string;                                  // classe extra no #conteudo (o CSS usa)
  montar: (container: HTMLElement) => void;
  desmontar: () => void;
}

const ROTAS: Record<string, Rota> = {
  '#/painel': {
    id: 'painel',
    titulo: 'Painel · MediRoom',
    classe: '',
    montar: painel.montar,
    desmontar: painel.desmontar,
  },
  '#/movimentacoes': {
    id: 'historico',
    titulo: 'Movimentações · MediRoom',
    classe: 'mr-historico',
    montar: historico.montar,
    desmontar: historico.desmontar,
  },
  '#/cadastro': {
    id: 'cadastro',
    titulo: 'Cadastrar ativo · MediRoom',
    classe: 'mr-cadastro',
    montar: cadastro.montar,
    desmontar: cadastro.desmontar,
  },
  '#/responsaveis': {
    id: 'responsaveis',
    titulo: 'Responsáveis · MediRoom',
    // A classe "mr-responsaveis" já vem no <div> de dentro do template;
    // no HTML antigo ela NÃO ficava no <main>, então aqui não repetimos.
    classe: '',
    montar: responsaveis.montar,
    desmontar: responsaveis.desmontar,
  },
};

// Para onde ir quando o hash está vazio ou a rota não existe.
const ROTA_PADRAO = '#/painel';

// Guarda a tela que está na área agora, para desmontá-la antes de trocar.
let rotaAtual: Rota | null = null;

// ------------------------------------------------------------
// Ponto ÚNICO de verificação de login.
//
// Hoje o MediRoom não tem login (login.html segue separado e a
// checagem de sessão ainda não existe). Quando ela existir, é aqui
// que ela entra: se o usuário não estiver logado, redirecione antes
// de qualquer tela ser montada, por exemplo:
//
//   if (!estaLogado()) {
//     window.location.replace('login.html');
//     return false;
//   }
// ------------------------------------------------------------
function garantirAcesso(): boolean {
  return true;
}

// Descobre qual rota o endereço atual pede.
function resolverRota(): string {
  const hash = window.location.hash;

  if (hash === '' || !hash.startsWith('#/')) return ROTA_PADRAO;
  if (hash in ROTAS) return hash;

  // Rota desconhecida: volta para o painel.
  return ROTA_PADRAO;
}

// Fade curto no conteúdo (a animação está no app.css).
function animarTroca(container: HTMLElement): void {
  container.classList.remove('mr-trocando');
  void container.offsetWidth; // força o navegador a reiniciar a animação
  container.classList.add('mr-trocando');
}

// Troca só o conteúdo de #conteudo.
function renderizar(): void {
  const container = pegar<HTMLElement>('#conteudo');
  const hash = window.location.hash;

  // Link de âncora (ex.: "Pular para o conteúdo"): não é troca de tela.
  // Se a página abriu direto numa âncora, ainda assim monta a rota padrão.
  const ehAncora = hash !== '' && !hash.startsWith('#/');
  if (ehAncora && rotaAtual) return;

  const alvo = ehAncora ? ROTA_PADRAO : resolverRota();

  // Hash vazio ou rota desconhecida: corrige a URL sem criar histórico.
  if (!ehAncora && hash !== alvo) {
    window.history.replaceState(null, '', alvo);
  }

  const rota = ROTAS[alvo];
  if (!rota) return;

  // Já está nessa tela (ex.: voltar de uma âncora): não remonta.
  if (rota === rotaAtual) {
    marcarPaginaAtiva(rota.id);
    atualizarBarraSuperior(rota.id);
    return;
  }

  // 1) Para tudo o que a tela atual deixou rodando (ex.: polling do painel)
  rotaAtual?.desmontar();

  // 2) Limpa a área e aplica a classe que o CSS da tela espera
  container.className = rota.classe;
  container.replaceChildren();

  // 3) Monta a nova tela
  rota.montar(container);
  rotaAtual = rota;

  // 4) Ajustes finais: menu, título, rolagem e fade
  marcarPaginaAtiva(rota.id);
  atualizarBarraSuperior(rota.id);
  document.title = rota.titulo;
  window.scrollTo(0, 0);
  animarTroca(container);
}

// ------------------------------------------------------------
// Inicialização: roda uma única vez quando a página abre.
// ------------------------------------------------------------
function iniciarAplicacao(): void {
  // Antes de montar qualquer tela: verificação de login (ver acima).
  if (!garantirAcesso()) return;

  montarLayout(); // menu lateral e barra superior: uma vez só

  const container = pegar<HTMLElement>('#conteudo');

  // Remove a classe do fade quando a animação termina.
  container.addEventListener('animationend', (evento) => {
    if (evento.animationName === 'mr-fade-conteudo') {
      container.classList.remove('mr-trocando');
    }
  });

  // Voltar/avançar do navegador mudam o hash -> disparam "hashchange".
  window.addEventListener('hashchange', renderizar);

  renderizar();
}

iniciarAplicacao();
