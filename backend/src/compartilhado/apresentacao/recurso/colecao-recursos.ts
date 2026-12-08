import type { LinksRecursos } from '@/compartilhado/apresentacao/recurso/link-recurso';
import { Recurso, type DadosRecurso } from '@/compartilhado/apresentacao/recurso/recurso';
import type { MetadadosPaginacao } from '@/compartilhado/apresentacao/recurso/paginacao';

export interface MetadadosColecaoRecursos {
    paginacao: MetadadosPaginacao;
    _links: LinksRecursos;
}

export class ColecaoRecursos<T extends object> {
    public readonly data: DadosRecurso<T>[];

    public readonly _meta: MetadadosColecaoRecursos;

    constructor(recursos: Recurso<T>[], paginacao: MetadadosPaginacao, links: LinksRecursos) {
        this.data = recursos.map((recurso) => recurso.data);

        this._meta = {
            paginacao,
            _links: links,
        };
    }
}
