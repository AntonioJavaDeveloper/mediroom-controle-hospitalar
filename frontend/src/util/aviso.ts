import { pegar } from './dom.js';

export function avisar(mensagem: string, tipo: 'sucesso' | 'erro' = 'sucesso'): void {
  const toast = document.createElement('div');
  toast.className = `toast mr-toast mr-toast-${tipo}`;
  toast.setAttribute('role', tipo === 'erro' ? 'alert' : 'status');
  toast.setAttribute('aria-atomic', 'true');

  const corpo = document.createElement('div');
  corpo.className = 'toast-body';
  corpo.textContent = mensagem;
  toast.append(corpo);

  pegar('#avisos').append(toast);
  toast.addEventListener('hidden.bs.toast', () => toast.remove());
  bootstrap.Toast.getOrCreateInstance(toast, { delay: 5000 }).show();
}
