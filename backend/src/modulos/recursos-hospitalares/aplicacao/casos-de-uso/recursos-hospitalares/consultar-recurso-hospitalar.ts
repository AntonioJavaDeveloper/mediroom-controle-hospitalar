import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';

import type { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';

import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

export class ConsultarRecursoHospitalar {
    constructor(private readonly recursosHospitalares: RecursosHospitalares) {}

    public async executar(id: number): Promise<RecursoHospitalar> {
        const recursoHospitalar = await this.recursosHospitalares.buscarPorId(id);

        if (!recursoHospitalar) {
            throw new RecursoHospitalarNaoEncontrado();
        }

        return recursoHospitalar;
    }
}
