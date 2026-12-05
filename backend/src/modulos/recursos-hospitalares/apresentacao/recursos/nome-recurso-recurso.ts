import type { LinksRecursos } from '@/compartilhado/apresentacao/recurso/link-recurso';

import { Recurso } from '@/compartilhado/apresentacao/recurso/recurso';

import type { NomeRecurso } from '@/modulos/recursos-hospitalares/dominio/agregados/nome-recurso';

import type { NomeRecursoResposta } from '@/modulos/recursos-hospitalares/apresentacao/dtos/nome-recurso-resposta';

import { NomeRecursoMapeador } from '@/modulos/recursos-hospitalares/apresentacao/mapeadores/nome-recurso-mapeador';

export class NomeRecursoRecurso extends Recurso<NomeRecursoResposta> {
    constructor(nomeRecurso: NomeRecurso, links: LinksRecursos) {
        super(NomeRecursoMapeador.paraResposta(nomeRecurso), links);
    }
}
