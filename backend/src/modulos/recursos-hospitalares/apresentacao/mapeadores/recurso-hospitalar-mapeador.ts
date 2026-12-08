import type { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';
import type { RecursoHospitalarSaida } from '@/modulos/recursos-hospitalares/apresentacao/dtos/saida/recurso-hospitalar-saida';

export class RecursoHospitalarMapeador {
    static paraSaida(recurso: RecursoHospitalar): RecursoHospitalarSaida {
        const uuid = recurso.obterUuid();

        if (uuid === null) {
            throw new Error('Não é possível representar um recurso hospitalar sem UUID.');
        }

        return {
            uuid,
            nome: recurso.obterNome(),
            patrimonio: recurso.obterPatrimonio().obterValor(),
            disponivel: recurso.estaDisponivel(),
        };
    }
}
