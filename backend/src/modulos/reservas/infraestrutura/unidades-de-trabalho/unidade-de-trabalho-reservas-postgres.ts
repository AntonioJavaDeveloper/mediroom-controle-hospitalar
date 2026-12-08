import type { PoolClient } from 'pg';

import type { UnidadeDeTrabalhoReservas } from '@/modulos/reservas/aplicacao/contratos/unidade-de-trabalho-reservas';
import { ReservasPostgres } from '@/modulos/reservas/infraestrutura/repositorios/reservas-postgres';
import { RecursosHospitalaresPostgres } from '@/modulos/recursos-hospitalares/infraestrutura/repositorios/recursos-hospitalares-postgres';
import { ResponsaveisPostgres } from '@/modulos/responsaveis/infraestrutura/repositorios/responsaveis-postgres';

class UnidadeDeTrabalhoReservasPostgres implements UnidadeDeTrabalhoReservas {
    readonly reservas: ReservasPostgres;
    readonly recursosHospitalares: RecursosHospitalaresPostgres;
    readonly responsaveis: ResponsaveisPostgres;

    constructor(cliente: PoolClient) {
        this.reservas = new ReservasPostgres(cliente);
        this.recursosHospitalares = new RecursosHospitalaresPostgres(cliente);
        this.responsaveis = new ResponsaveisPostgres(cliente);
    }
}

export { UnidadeDeTrabalhoReservasPostgres };
