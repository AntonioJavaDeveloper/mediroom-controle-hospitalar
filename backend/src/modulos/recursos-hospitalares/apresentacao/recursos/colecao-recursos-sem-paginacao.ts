import type { LinksRecursos } from '@/compartilhado/apresentacao/recurso/link-recurso';

import type { DadosRecurso } from '@/compartilhado/apresentacao/recurso/recurso';

import { Recurso } from '@/compartilhado/apresentacao/recurso/recurso';

export class ColecaoRecursosSemPaginacao<T extends object> {
    public readonly data: DadosRecurso<T>[];

    public readonly _meta: {
        _links: LinksRecursos;
    };

    constructor(recursos: Recurso<T>[], links: LinksRecursos) {
        this.data = recursos.map((recurso) => recurso.data);

        this._meta = {
            _links: links,
        };
    }
}
