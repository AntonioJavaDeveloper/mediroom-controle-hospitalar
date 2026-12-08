import type { UnidadeDeTrabalhoResponsaveis } from '@/modulos/responsaveis/aplicacao/contratos/unidade-de-trabalho-responsaveis';
import type { TransacoesResponsaveis } from '@/modulos/responsaveis/aplicacao/contratos/transacoes-responsaveis';
import { UnidadeDeTrabalhoResponsaveisPostgres } from '@/modulos/responsaveis/infraestrutura/unidades-de-trabalho/unidade-de-trabalho-responsaveis-postgres';
import { TransacaoPostgres } from '@/compartilhado/infraestrutura/banco-de-dados/transacao-pg';

class TransacoesResponsaveisPostgres implements TransacoesResponsaveis {
    constructor(private readonly transacao: TransacaoPostgres) {}

    async executar<T>(
        operacao: (unidadeDeTrabalho: UnidadeDeTrabalhoResponsaveis) => Promise<T>,
    ): Promise<T> {
        return this.transacao.executar(async (cliente) => {
            const unidadeDeTrabalho = new UnidadeDeTrabalhoResponsaveisPostgres(cliente);

            return operacao(unidadeDeTrabalho);
        });
    }
}

export { TransacoesResponsaveisPostgres };
