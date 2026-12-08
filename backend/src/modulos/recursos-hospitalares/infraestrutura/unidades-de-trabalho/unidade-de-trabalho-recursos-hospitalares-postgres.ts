import type { PoolClient } from 'pg';

import type { UnidadeDeTrabalhoRecursosHospitalares } from '@/modulos/recursos-hospitalares/aplicacao/contratos/unidade-de-trabalho-recursos-hospitalares';
import { RecursosHospitalaresPostgres } from '@/modulos/recursos-hospitalares/infraestrutura/repositorios/recursos-hospitalares-postgres';

class UnidadeDeTrabalhoRecursosHospitalaresPostgres implements UnidadeDeTrabalhoRecursosHospitalares {
    readonly recursosHospitalares: RecursosHospitalaresPostgres;

    constructor(cliente: PoolClient) {
        this.recursosHospitalares = new RecursosHospitalaresPostgres(cliente);
    }
}

export { UnidadeDeTrabalhoRecursosHospitalaresPostgres };
