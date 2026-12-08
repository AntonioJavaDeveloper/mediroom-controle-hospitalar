//Os models são responsáveis pelas consultas SQL.

import pool from '../banco-de-dados/data-source.pg';
import type {
    Recursos_Hospitalares,
    CriarRecurso,
    AtualizarRecurso
} from '../interfaces/recursos.interface';

export const RecursosModel = {

    async listar() {
        const resposta = await pool.query<Recursos_Hospitalares>(
            'SELECT * FROM recursos_hospitalares ORDER BY id ASC'
        );

        return resposta.rows;
    },

    async buscarPorId(id: number) {
        const resposta = await pool.query<Recursos_Hospitalares>(
            'SELECT * FROM recursos_hospitalares WHERE id = $1',
            [id]
        );

        return resposta.rows[0];
    },

    async buscarPorPatrimonio(patrimonio: string) {
        const resposta = await pool.query<Recursos_Hospitalares>(
            'SELECT * FROM recursos_hospitalares WHERE patrimonio = $1',
            [patrimonio]
        );

        return resposta.rows[0];
    },

    async criar(dados: CriarRecurso) {
        const resposta = await pool.query<Recursos_Hospitalares>(
            `INSERT INTO recursos_hospitalares
            (nome, patrimonio, disponivel)
            VALUES ($1, $2, $3)
            RETURNING *`,
            [dados.nome, dados.patrimonio, dados.disponivel]
        );

        return resposta.rows[0];
    },

    async atualizar(id: number, dados: AtualizarRecurso) {
        const resposta = await pool.query<Recursos_Hospitalares>(
            `UPDATE recursos_hospitalares SET
                nome = COALESCE($1, nome),
                patrimonio = COALESCE($2, patrimonio),
                disponivel = COALESCE($3, disponivel)
            WHERE id = $4
            RETURNING *`,
            [
                dados.nome ?? null,
                dados.patrimonio ?? null,
                dados.disponivel ?? null,
                id
            ]
        );

        return resposta.rows[0];
    },

    async excluir(id: number) {
        const resposta = await pool.query<Recursos_Hospitalares>(
            `DELETE FROM recursos_hospitalares
             WHERE id = $1
             RETURNING *`,
            [id]
        );

        return resposta.rows[0];
    }
};
