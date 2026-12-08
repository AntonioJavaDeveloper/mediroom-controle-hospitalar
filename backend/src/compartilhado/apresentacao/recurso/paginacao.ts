import type { LinkRecurso, LinksRecursos } from '@/compartilhado/apresentacao/recurso/link-recurso';

export interface MetadadosPaginacao {
    pagina: number;
    limite: number;
    totalItens: number;
    totalPaginas: number;
}

export interface OpcoesPaginacao {
    urlOriginal: string;
    pagina: number;
    limite: number;
    totalItens: number;
}

export function criarMetadadosPaginacao(
    opcoes: Pick<OpcoesPaginacao, 'pagina' | 'limite' | 'totalItens'>,
): MetadadosPaginacao {
    const totalPaginas = Math.ceil(opcoes.totalItens / opcoes.limite);

    return {
        pagina: opcoes.pagina,
        limite: opcoes.limite,
        totalItens: opcoes.totalItens,
        totalPaginas,
    };
}

export function criarLinksPaginacao(opcoes: OpcoesPaginacao): LinksRecursos {
    const { urlOriginal, pagina, limite, totalItens } = opcoes;
    const totalPaginas = Math.ceil(totalItens / limite);

    const criarLink = (paginaDestino: number): LinkRecurso => {
        const url = new URL(urlOriginal, 'http://localhost');

        url.searchParams.set('pagina', String(paginaDestino));
        url.searchParams.set('limite', String(limite));

        return {
            href: `${url.pathname}${url.search}`,
            method: 'GET',
        };
    };

    const links: LinksRecursos = {
        atual: criarLink(pagina),
    };

    if (totalPaginas === 0) {
        return links;
    }

    links.inicio = criarLink(1);
    links.fim = criarLink(totalPaginas);

    if (pagina < totalPaginas) {
        links.proximo = criarLink(pagina + 1);
    }

    if (pagina > 1) {
        const paginaAnterior = pagina > totalPaginas ? totalPaginas : pagina - 1;

        links.anterior = criarLink(paginaAnterior);
    }

    return links;
}
