import type { Pool, PoolClient } from 'pg';

class TransacaoPostgres {
    constructor(private readonly pool: Pool) {}

    async executar<T>(operacao: (cliente: PoolClient) => Promise<T>): Promise<T> {
        const cliente = await this.pool.connect();

        let transacaoIniciada = false;

        try {
            await cliente.query('BEGIN');
            transacaoIniciada = true;

            const resultado = await operacao(cliente);

            await cliente.query('COMMIT');
            transacaoIniciada = false;

            return resultado;
        } catch (erro: unknown) {
            if (transacaoIniciada) {
                try {
                    await cliente.query('ROLLBACK');
                } catch {
                    // Preserva o erro original da operação.
                }
            }

            throw erro;
        } finally {
            cliente.release();
        }
    }
}

export { TransacaoPostgres };
