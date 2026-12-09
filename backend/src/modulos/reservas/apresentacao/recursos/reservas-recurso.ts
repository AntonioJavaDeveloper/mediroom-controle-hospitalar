import { Recurso } from '@/compartilhado/apresentacao/recurso/recurso';
import type { LinksRecursos } from '@/compartilhado/apresentacao/recurso/link-recurso';
import type { ReservaSaida } from '@/modulos/reservas/apresentacao/dtos/saida/reserva-saida';

export class ReservasRecurso {
    static criar(dados: ReservaSaida): Recurso<ReservaSaida> {
        const caminho = `/reservas/${dados.uuid}`;

        const links: LinksRecursos = {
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
        };

        if (dados.dataDevolucao !== null) {
            links.desfazerDevolucao = {
                href: `${caminho}/devolucao`,
                method: 'DELETE',
            };
        }

        return new Recurso(dados, links);
    }
}
