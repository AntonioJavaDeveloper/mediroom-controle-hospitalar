//Os models são responsáveis pelas consultas SQL.

import pool from '../banco-de-dados/data-source.pg';
import type { PoolClient } from 'pg';
import type { Reservas, CriarReserva } from '../interfaces/reservas.interface';
import type { Recursos_Hospitalares } from '../interfaces/recursos.interface';
import type { Responsavel } from '../interfaces/responsavel.interface';

export const ReservasModel = {

    async listar() {
        const resposta = await pool.query<Reservas>(
            'SELECT * FROM reservas ORDER BY id ASC'
        );

        return resposta.rows;
    },

    async buscarAtivasPorRecurso(
        cliente: PoolClient,
        recursoId: number
    ) {
        const resposta = await cliente.query<Reservas>(
            `SELECT * FROM reservas
             WHERE recurso_id = $1
             AND data_devolucao IS NULL`,
            [recursoId]
        );

        return resposta.rows[0];
    },

    async buscarResponsavel(
        cliente: PoolClient,
        id: number
    ) {
        const resposta = await cliente.query<Responsavel>(
            'SELECT * FROM responsavel WHERE id = $1',
            [id]
        );

        return resposta.rows[0];
    },

    async buscarRecursoBloqueado(
        cliente: PoolClient,
        id: number
    ) {
        const resposta = await cliente.query<Recursos_Hospitalares>(
            `SELECT * FROM recursos_hospitalares
             WHERE id = $1
             FOR UPDATE`,
            [id]
        );

        return resposta.rows[0];
    },

    async criar(
        cliente: PoolClient,
        dados: CriarReserva
    ) {
        const resposta = await cliente.query<Reservas>(
            `INSERT INTO reservas
            (recurso_id, responsavel_id, procedimento, data_retirada)
            VALUES ($1, $2, $3, NOW())
            RETURNING *`,
            [
                dados.recurso_id,
                dados.responsavel_id,
                dados.procedimento
            ]
        );

        return resposta.rows[0];
    },

    async buscarReservaBloqueada(
        cliente: PoolClient,
        id: number
    ) {
        const resposta = await cliente.query<Reservas>(
            `SELECT * FROM reservas
             WHERE id = $1
             FOR UPDATE`,
            [id]
        );

        return resposta.rows[0];
    },

    async atualizarDevolucao(
        cliente: PoolClient,
        id: number,
        data: Date | null
    ) {
        await cliente.query(
            `UPDATE reservas
             SET data_devolucao = $1
             WHERE id = $2`,
            [data, id]
        );
    },

    async atualizarDisponibilidade(
        cliente: PoolClient,
        id: number,
        disponivel: boolean
    ) {
        await cliente.query(
            `UPDATE recursos_hospitalares
             SET disponivel = $1
             WHERE id = $2`,
            [disponivel, id]
        );
    }
};
