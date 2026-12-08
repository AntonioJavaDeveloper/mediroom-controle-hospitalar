import type { Pool, PoolClient, QueryResultRow } from 'pg';

import { Reserva } from '@/modulos/reservas/dominio/agregados/reserva';

import type { Reservas } from '@/modulos/reservas/dominio/repositorios/reservas';
import type { ResultadoPaginado } from '@/compartilhado/dominio/repositorios/resultado-paginado';

interface LinhaReserva extends QueryResultRow {
    id: number;
    uuid: string;
    recurso_id: number;
    responsavel_id: number;
    procedimento: string;
    data_retirada: Date;
    data_devolucao: Date | null;
}

interface LinhaExistencia extends QueryResultRow {
    existe: boolean;
}

interface LinhaContagem extends QueryResultRow {
    total: string;
}

const COLUNAS_RESERVA = `
    id,
    uuid,
    recurso_id,
    responsavel_id,
    procedimento,
    data_retirada,
    data_devolucao
`;

class ReservasPostgres implements Reservas {
    constructor(private readonly conexao: Pool | PoolClient) {}

    async salvar(reserva: Reserva): Promise<Reserva> {
        const resultado = await this.conexao.query<LinhaReserva>(
            `
                INSERT INTO reservas (
                    recurso_id,
                    responsavel_id,
                    procedimento,
                    data_retirada
                )
                VALUES ($1, $2, $3, $4)
                RETURNING ${COLUNAS_RESERVA}
            `,
            [
                reserva.obterRecursoId(),
                reserva.obterResponsavelId(),
                reserva.obterProcedimento(),
                reserva.obterDataRetirada(),
            ],
        );

        const linha = resultado.rows[0];

        if (!linha) {
            throw new Error('Não foi possível cadastrar a reserva.');
        }

        return this.reconstituir(linha);
    }

    async atualizar(reserva: Reserva): Promise<Reserva | null> {
        const uuid = reserva.obterUuid();

        if (uuid === null) {
            return null;
        }

        const resultado = await this.conexao.query<LinhaReserva>(
            `
                UPDATE reservas
                SET data_devolucao = $2
                WHERE uuid = $1
                RETURNING ${COLUNAS_RESERVA}
            `,
            [uuid, reserva.obterDataDevolucao()],
        );

        const linha = resultado.rows[0];

        return linha ? this.reconstituir(linha) : null;
    }

    async buscarPorUuid(uuid: string): Promise<Reserva | null> {
        const resultado = await this.conexao.query<LinhaReserva>(
            `
                SELECT ${COLUNAS_RESERVA}
                FROM reservas
                WHERE uuid = $1
            `,
            [uuid],
        );

        const linha = resultado.rows[0];

        return linha ? this.reconstituir(linha) : null;
    }

    async buscarPorUuidParaAtualizacao(uuid: string): Promise<Reserva | null> {
        const resultado = await this.conexao.query<LinhaReserva>(
            `
                SELECT ${COLUNAS_RESERVA}
                FROM reservas
                WHERE uuid = $1
                FOR UPDATE
            `,
            [uuid],
        );

        const linha = resultado.rows[0];

        return linha ? this.reconstituir(linha) : null;
    }

    async buscarPorIdInterno(id: number): Promise<Reserva | null> {
        const resultado = await this.conexao.query<LinhaReserva>(
            `
                SELECT ${COLUNAS_RESERVA}
                FROM reservas
                WHERE id = $1
            `,
            [id],
        );

        const linha = resultado.rows[0];

        return linha ? this.reconstituir(linha) : null;
    }

    async existeReservaAtivaParaRecurso(recursoId: number): Promise<boolean> {
        const resultado = await this.conexao.query<LinhaExistencia>(
            `
                SELECT EXISTS (
                    SELECT 1
                    FROM reservas
                    WHERE recurso_id = $1
                      AND data_devolucao IS NULL
                ) AS existe
            `,
            [recursoId],
        );

        return resultado.rows[0]?.existe ?? false;
    }

    async listar(deslocamento: number, limite: number): Promise<ResultadoPaginado<Reserva>> {
        const resultado = await this.conexao.query<LinhaReserva>(
            `
            SELECT ${COLUNAS_RESERVA}
            FROM reservas
            ORDER BY id
            LIMIT $1
            OFFSET $2
        `,
            [limite, deslocamento],
        );

        const resultadoContagem = await this.conexao.query<LinhaContagem>(
            `
            SELECT COUNT(*) AS total
            FROM reservas
        `,
        );

        return {
            itens: resultado.rows.map((linha) => this.reconstituir(linha)),
            totalItens: Number(resultadoContagem.rows[0]?.total ?? '0'),
        };
    }

    private reconstituir(linha: LinhaReserva): Reserva {
        return Reserva.reconstituir({
            id: linha.id,
            uuid: linha.uuid,
            recursoId: linha.recurso_id,
            responsavelId: linha.responsavel_id,
            procedimento: linha.procedimento,
            dataRetirada: linha.data_retirada,
            dataDevolucao: linha.data_devolucao,
        });
    }
}

export { ReservasPostgres };
