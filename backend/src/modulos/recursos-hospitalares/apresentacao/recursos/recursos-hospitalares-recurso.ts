import { Recurso } from '@/compartilhado/apresentacao/recurso/recurso';
import type { LinksRecursos } from '@/compartilhado/apresentacao/recurso/link-recurso';
import type { RecursoHospitalarSaida } from '@/modulos/recursos-hospitalares/apresentacao/dtos/saida/recurso-hospitalar-saida';

export class RecursosHospitalaresRecurso {
    static criar(dados: RecursoHospitalarSaida): Recurso<RecursoHospitalarSaida> {
        const caminho = `/recursos-hospitalares/${encodeURIComponent(dados.uuid)}`;

        const links: LinksRecursos = {
            self: {
                href: caminho,
                method: 'GET',
            },
            colecao: {
                href: '/recursos-hospitalares',
                method: 'GET',
            },
            atualizar: {
                href: caminho,
                method: 'PATCH',
            },
            excluir: {
                href: caminho,
                method: 'DELETE',
            },
        };

        if (dados.disponivel) {
            links.marcarComoIndisponivel = {
                href: `${caminho}/disponibilidade`,
                method: 'PATCH',
            };
        } else {
            links.marcarComoDisponivel = {
                href: `${caminho}/disponibilidade`,
                method: 'PATCH',
            };
        }

        return new Recurso(dados, links);
    }
}
