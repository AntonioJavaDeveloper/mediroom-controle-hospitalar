import type { PoolClient } from 'pg';

import type { UnidadeDeTrabalhoResponsaveis } from '@/modulos/responsaveis/aplicacao/contratos/unidade-de-trabalho-responsaveis';
import { ResponsaveisPostgres } from '@/modulos/responsaveis/infraestrutura/repositorios/responsaveis-postgres';

class UnidadeDeTrabalhoResponsaveisPostgres implements UnidadeDeTrabalhoResponsaveis {
    readonly responsaveis: ResponsaveisPostgres;

    constructor(cliente: PoolClient) {
        this.responsaveis = new ResponsaveisPostgres(cliente);
    }
}

export { UnidadeDeTrabalhoResponsaveisPostgres };
