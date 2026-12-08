import { Recurso } from '@/compartilhado/apresentacao/recurso/recurso';
import type { LinksRecursos } from '@/compartilhado/apresentacao/recurso/link-recurso';
import type { ResponsavelSaida } from '@/modulos/responsaveis/apresentacao/dtos/saida/responsavel-saida';

export class ResponsaveisRecurso {
    static criar(dados: ResponsavelSaida): Recurso<ResponsavelSaida> {
        const caminho = `/responsaveis/${encodeURIComponent(dados.uuid)}`;

        const links: LinksRecursos = {
            self: {
                href: caminho,
                method: 'GET',
            },
            colecao: {
                href: '/responsaveis',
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

        return new Recurso(dados, links);
    }
}
