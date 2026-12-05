import type { NomeRecurso } from '@/modulos/recursos-hospitalares/dominio/agregados/nome-recurso';

import type { NomeRecursoResposta } from '@/modulos/recursos-hospitalares/apresentacao/dtos/nome-recurso-resposta';

export class NomeRecursoMapeador {
    public static paraResposta(nomeRecurso: NomeRecurso): NomeRecursoResposta {
        return {
            id: nomeRecurso.id!,
            tipoId: nomeRecurso.tipoId,
            nome: nomeRecurso.nome,
            descricao: nomeRecurso.descricao,
        };
    }
}
