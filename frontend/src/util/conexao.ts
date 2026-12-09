// Estado da conexão com a API, compartilhado entre as páginas do MediRoom.
//
// O selo do topo ("Ao vivo" / "Reconectando...") é montado junto com o layout,
// e cada página informa aqui se a última busca deu certo ou falhou. O estado
// fica salvo no sessionStorage para não "voltar para Ao vivo" ao trocar de tela.

const CHAVE = 'mediroom:conexao';

type EstadoConexao = 'ok' | 'erro';

// Conta quantas falhas aconteceram seguidas (para não piscar por 1 falha só)
let falhasSeguidas = 0;

// Pinta o selo do topo e guarda o estado para as próximas páginas
function pintar(estado: EstadoConexao): void {
  const selo = document.querySelector<HTMLElement>('#selo-sync');
  if (!selo) return;

  selo.classList.toggle('live-indicator--ok', estado === 'ok');
  selo.classList.toggle('live-indicator--error', estado === 'erro');
  selo.textContent = estado === 'ok' ? 'Ao vivo' : 'Reconectando...';

  try {
    sessionStorage.setItem(CHAVE, estado);
  } catch {
    // sessionStorage indisponível: o selo ainda funciona, só não persiste.
  }
}

// Aplica o estado salvo. Chamado pelo layout logo depois de montar o cabeçalho.
export function aplicarEstadoConexao(): void {
  let estado: EstadoConexao = 'ok';

  try {
    if (sessionStorage.getItem(CHAVE) === 'erro') estado = 'erro';
  } catch {
    // Sem acesso ao sessionStorage: começa como "Ao vivo".
  }

  pintar(estado);
}

// Uma busca deu certo: zera as falhas e volta para o selo verde
export function registrarSucesso(): void {
  falhasSeguidas = 0;
  pintar('ok');
}

// Uma busca falhou: só mostra "Reconectando..." depois de 2 falhas seguidas
export function registrarFalha(): void {
  falhasSeguidas += 1;

  if (falhasSeguidas >= 2) pintar('erro');
}
