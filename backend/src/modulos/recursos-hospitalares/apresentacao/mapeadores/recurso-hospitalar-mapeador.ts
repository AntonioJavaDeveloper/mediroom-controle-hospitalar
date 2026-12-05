import type { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';

import type { RecursoHospitalarResposta } from '@/modulos/recursos-hospitalares/apresentacao/dtos/recurso-hospitalar-resposta';

export class RecursoHospitalarMapeador {
    public static paraResposta(recursoHospitalar: RecursoHospitalar): RecursoHospitalarResposta {
        return {
            id: recursoHospitalar.id!,
            nomeRecursoId: recursoHospitalar.nomeRecursoId,
            patrimonio: recursoHospitalar.patrimonio.valor,
            disponivel: recursoHospitalar.estaDisponivel(),
            descricao: recursoHospitalar.descricao,
            localizacao: recursoHospitalar.localizacao,
        };
    }
}
