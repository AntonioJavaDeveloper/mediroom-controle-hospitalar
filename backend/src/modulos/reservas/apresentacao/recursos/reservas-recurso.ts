import { Recurso } from '@/compartilhado/apresentacao/recurso/recurso';
import type { ReservaSaida } from '@/modulos/reservas/apresentacao/dtos/saida/reserva-saida';

export class ReservasRecurso {
    static criar(dados: ReservaSaida): Recurso<ReservaSaida> {
        const caminho = `/reservas/${dados.uuid}`;

        return new Recurso(dados, {
            atual: {
                href: caminho,
                method: 'GET',
            },
            colecao: {
                href: '/reservas',
                method: 'GET',
            },
            registrarDevolucao: {
                href: `${caminho}/devolucao`,
                method: 'PATCH',
            },
        });
    }
}
