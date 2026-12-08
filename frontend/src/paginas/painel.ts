
import { listarRecursos, listarReservas } from '../api/api.js';
import { pegar } from '../util/dom.js';
import { criarCard } from '../componentes/card-recurso.js';
import { montarLayout } from '../componentes/layout.js';
import { aoMovimentar } from '../util/eventos.js';

async function carregar(): Promise<void> {
  const grade = pegar<HTMLDivElement>('#grade-recursos');

  try {
    // Busca recursos e reservas simultaneamente
    const [recursos, reservas] = await Promise.all([
      listarRecursos(),
      listarReservas(),
    ]);

    // Guarda somente as reservas que ainda estão ativas
    const reservasAtivas = new Map(
      reservas
        .filter((reserva) => reserva.data_devolucao === null)
        .map((reserva) => [reserva.recurso_id, reserva])
    );

    // Cria um card para cada recurso
    const cards = recursos.map((recurso) => {
      const reserva = reservasAtivas.get(recurso.id);
      return criarCard(recurso, reserva);
    });

    // Insere todos os cards na grade
    grade.replaceChildren(...cards);

  } catch (erro) {
    console.error('Erro ao carregar painel:', erro);
    grade.textContent = 'Não foi possível carregar os recursos.';
  }
}

// Monta o menu e a barra superior
montarLayout('painel');

// Carrega o painel ao abrir a página
carregar();

// Atualiza o painel após uma movimentação
function destacarCard(recursoId: number): void {
  const grade = pegar<HTMLDivElement>('#grade-recursos');

  const card = grade.querySelector<HTMLElement>(
    `[data-id="${recursoId}"]`
  );

  if (!card) return;

  card.classList.add('mr-destaque');

  window.setTimeout(() => {
    card.classList.remove('mr-destaque');
  }, 2000);
}

aoMovimentar((mov) => {
  void carregar().then(() => {
    destacarCard(mov.reserva.recurso_id);
  });
});
