import type {
    LinksRecursos,
    MetadadosRecurso,
} from '@/compartilhado/apresentacao/recurso/link-recurso';

export type DadosRecurso<T extends object> = T & {
    _meta: MetadadosRecurso;
};

export class Recurso<T extends object> {
    public readonly data: DadosRecurso<T>;

    constructor(dados: T, links: LinksRecursos) {
        this.data = {
            ...dados,
            _meta: {
                _links: links,
            },
        };
    }
}
