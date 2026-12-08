//Os models são responsáveis pelas consultas SQL.

import pool from '../banco-de-dados/data-source.pg';
import type {
    Responsavel,
    CriarResponsavel
} from '../interfaces/responsavel.interface';

export const ResponsavelModel = {

    async listar() {
        const resposta = await pool.query<Responsavel>(
            'SELECT * FROM responsavel ORDER BY id ASC'
        );

        return resposta.rows;
    },

    async buscarPorId(id: number) {
        const resposta = await pool.query<Responsavel>(
            'SELECT * FROM responsavel WHERE id = $1',
            [id]
        );

        return resposta.rows[0];
    },

    async buscarPorCredenciais(credenciais: string) {
        const resposta = await pool.query<Responsavel>(
            'SELECT * FROM responsavel WHERE credenciais = $1',
            [credenciais]
        );

        return resposta.rows[0];
    },

    async criar(dados: CriarResponsavel) {
        const resposta = await pool.query<Responsavel>(
            `INSERT INTO responsavel
            (nome, credenciais, setor)
            VALUES ($1, $2, $3)
            RETURNING *`,
            [dados.nome, dados.credenciais, dados.setor]
        );

        return resposta.rows[0];
    }
};
