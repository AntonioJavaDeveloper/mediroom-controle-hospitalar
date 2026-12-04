import type { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';

import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

export class ListarRecursosHospitalares {
    constructor(private readonly recursosHospitalares: RecursosHospitalares) {}

    public async executar(): Promise<RecursoHospitalar[]> {
        return this.recursosHospitalares.listar();
    }
}
