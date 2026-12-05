import type { Tipo } from '@/modulos/recursos-hospitalares/dominio/agregados/tipo';

import type { TipoResposta } from '@/modulos/recursos-hospitalares/apresentacao/dtos/tipo-resposta';

export class TipoMapeador {
    public static paraResposta(tipo: Tipo): TipoResposta {
        return {
            id: tipo.id!,
            nome: tipo.nome,
            descricao: tipo.descricao,
        };
    }
}
