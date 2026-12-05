import type { LinksRecursos } from '@/compartilhado/apresentacao/recurso/link-recurso';

import { Recurso } from '@/compartilhado/apresentacao/recurso/recurso';

import type { Tipo } from '@/modulos/recursos-hospitalares/dominio/agregados/tipo';

import type { TipoResposta } from '@/modulos/recursos-hospitalares/apresentacao/dtos/tipo-resposta';

import { TipoMapeador } from '@/modulos/recursos-hospitalares/apresentacao/mapeadores/tipo-mapeador';

export class TipoRecurso extends Recurso<TipoResposta> {
    constructor(tipo: Tipo, links: LinksRecursos) {
        super(TipoMapeador.paraResposta(tipo), links);
    }
}
