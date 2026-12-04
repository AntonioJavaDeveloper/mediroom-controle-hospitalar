export type MetodoHttp = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

export interface LinkRecurso {
    href: string;
    method: MetodoHttp;
}

export type LinksRecursos = Record<string, LinkRecurso>;

export interface MetadadosRecurso {
    _links: LinksRecursos;
}
