import type { UnidadeDeTrabalhoRecursosHospitalares } from '@/modulos/recursos-hospitalares/aplicacao/contratos/unidade-de-trabalho-recursos-hospitalares';
import type { TransacoesRecursosHospitalares } from '@/modulos/recursos-hospitalares/aplicacao/contratos/transacoes-recursos-hospitalares';
import { UnidadeDeTrabalhoRecursosHospitalaresPostgres } from '@/modulos/recursos-hospitalares/infraestrutura/unidades-de-trabalho/unidade-de-trabalho-recursos-hospitalares-postgres';
import { TransacaoPostgres } from '@/compartilhado/infraestrutura/banco-de-dados/transacao-pg';

class TransacoesRecursosHospitalaresPostgres implements TransacoesRecursosHospitalares {
    constructor(private readonly transacao: TransacaoPostgres) {}

    async executar<T>(
        operacao: (unidadeDeTrabalho: UnidadeDeTrabalhoRecursosHospitalares) => Promise<T>,
    ): Promise<T> {
        return this.transacao.executar(async (cliente) => {
            const unidadeDeTrabalho = new UnidadeDeTrabalhoRecursosHospitalaresPostgres(cliente);

            return operacao(unidadeDeTrabalho);
        });
    }
}

export { TransacoesRecursosHospitalaresPostgres };
