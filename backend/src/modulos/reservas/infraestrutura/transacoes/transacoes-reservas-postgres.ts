import type { UnidadeDeTrabalhoReservas } from '@/modulos/reservas/aplicacao/contratos/unidade-de-trabalho-reservas';
import type { TransacoesReservas } from '@/modulos/reservas/aplicacao/contratos/transacoes-reservas';
import { UnidadeDeTrabalhoReservasPostgres } from '@/modulos/reservas/infraestrutura/unidades-de-trabalho/unidade-de-trabalho-reservas-postgres';
import { TransacaoPostgres } from '@/compartilhado/infraestrutura/banco-de-dados/transacao-pg';

class TransacoesReservasPostgres implements TransacoesReservas {
    constructor(private readonly transacao: TransacaoPostgres) {}

    async executar<T>(
        operacao: (unidadeDeTrabalho: UnidadeDeTrabalhoReservas) => Promise<T>,
    ): Promise<T> {
        return this.transacao.executar(async (cliente) => {
            const unidadeDeTrabalho = new UnidadeDeTrabalhoReservasPostgres(cliente);

            return operacao(unidadeDeTrabalho);
        });
    }
}

export { TransacoesReservasPostgres };
