import type { LinksRecursos } from '@/compartilhado/apresentacao/recurso/link-recurso';

import { Recurso } from '@/compartilhado/apresentacao/recurso/recurso';

import type { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';

import type { RecursoHospitalarResposta } from '@/modulos/recursos-hospitalares/apresentacao/dtos/recurso-hospitalar-resposta';

import { RecursoHospitalarMapeador } from '@/modulos/recursos-hospitalares/apresentacao/mapeadores/recurso-hospitalar-mapeador';

export class RecursoHospitalarRecurso extends Recurso<RecursoHospitalarResposta> {
    constructor(recursoHospitalar: RecursoHospitalar, links: LinksRecursos) {
        super(RecursoHospitalarMapeador.paraResposta(recursoHospitalar), links);
    }
}
