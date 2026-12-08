import type { Pool, PoolClient, QueryResultRow } from 'pg';

import { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';

import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';
import type { ResultadoPaginado } from '@/compartilhado/dominio/repositorios/resultado-paginado';

interface LinhaResponsavel extends QueryResultRow {
    id: number;
    uuid: string;
    nome: string;
    credenciais: string;
    setor: string;
}

interface LinhaExistencia extends QueryResultRow {
    existe: boolean;
}

interface LinhaContagem extends QueryResultRow {
    total: string;
}

const COLUNAS_RESPONSAVEL = `
    id,
    uuid,
    nome,
    credenciais,
    setor
`;

class ResponsaveisPostgres implements Responsaveis {
    constructor(private readonly conexao: Pool | PoolClient) {}

    async salvar(responsavel: Responsavel): Promise<Responsavel> {
        const resultado = await this.conexao.query<LinhaResponsavel>(
            `
                INSERT INTO responsavel (
                    nome,
                    credenciais,
                    setor
                )
                VALUES ($1, $2, $3)
                RETURNING ${COLUNAS_RESPONSAVEL}
            `,
            [responsavel.obterNome(), responsavel.obterCredenciais(), responsavel.obterSetor()],
        );

        const linha = resultado.rows[0];

        if (!linha) {
            throw new Error('Não foi possível cadastrar o responsável.');
        }

        return this.reconstituir(linha);
    }

    async atualizar(responsavel: Responsavel): Promise<Responsavel | null> {
        const uuid = responsavel.obterUuid();

        if (uuid === null) {
            return null;
        }

        const resultado = await this.conexao.query<LinhaResponsavel>(
            `
                UPDATE responsavel
                SET
                    nome = $2,
                    credenciais = $3,
                    setor = $4
                WHERE uuid = $1
                RETURNING ${COLUNAS_RESPONSAVEL}
            `,
            [
                uuid,
                responsavel.obterNome(),
                responsavel.obterCredenciais(),
                responsavel.obterSetor(),
            ],
        );

        const linha = resultado.rows[0];

        return linha ? this.reconstituir(linha) : null;
    }

    async excluir(uuid: string): Promise<boolean> {
        const resultado = await this.conexao.query(
            `
                DELETE FROM responsavel
                WHERE uuid = $1
                RETURNING id
            `,
            [uuid],
        );

        return resultado.rowCount !== null && resultado.rowCount > 0;
    }

    async buscarPorUuid(uuid: string): Promise<Responsavel | null> {
        const resultado = await this.conexao.query<LinhaResponsavel>(
            `
                SELECT ${COLUNAS_RESPONSAVEL}
                FROM responsavel
                WHERE uuid = $1
            `,
            [uuid],
        );

        const linha = resultado.rows[0];

        return linha ? this.reconstituir(linha) : null;
    }

    async buscarPorUuidParaAtualizacao(uuid: string): Promise<Responsavel | null> {
        const resultado = await this.conexao.query<LinhaResponsavel>(
            `
                SELECT ${COLUNAS_RESPONSAVEL}
                FROM responsavel
                WHERE uuid = $1
                FOR UPDATE
            `,
            [uuid],
        );

        const linha = resultado.rows[0];

        return linha ? this.reconstituir(linha) : null;
    }

    async buscarPorIdInterno(id: number): Promise<Responsavel | null> {
        const resultado = await this.conexao.query<LinhaResponsavel>(
            `
                SELECT ${COLUNAS_RESPONSAVEL}
                FROM responsavel
                WHERE id = $1
            `,
            [id],
        );

        const linha = resultado.rows[0];

        return linha ? this.reconstituir(linha) : null;
    }

    async buscarPorCredenciais(credenciais: string): Promise<Responsavel | null> {
        const resultado = await this.conexao.query<LinhaResponsavel>(
            `
                SELECT ${COLUNAS_RESPONSAVEL}
                FROM responsavel
                WHERE credenciais = $1
            `,
            [credenciais],
        );

        const linha = resultado.rows[0];

        return linha ? this.reconstituir(linha) : null;
    }

    async existeComCredenciais(credenciais: string, ignorarId?: number): Promise<boolean> {
        const resultado = await this.conexao.query<LinhaExistencia>(
            `
                SELECT EXISTS (
                    SELECT 1
                    FROM responsavel
                    WHERE credenciais = $1
                      AND ($2::integer IS NULL OR id <> $2)
                ) AS existe
            `,
            [credenciais, ignorarId ?? null],
        );

        return resultado.rows[0]?.existe ?? false;
    }

    async listar(deslocamento: number, limite: number): Promise<ResultadoPaginado<Responsavel>> {
        const resultado = await this.conexao.query<LinhaResponsavel>(
            `
            SELECT ${COLUNAS_RESPONSAVEL}
            FROM responsavel
            ORDER BY id
            LIMIT $1
            OFFSET $2
        `,
            [limite, deslocamento],
        );

        const resultadoContagem = await this.conexao.query<LinhaContagem>(
            `
            SELECT COUNT(*) AS total
            FROM responsavel
        `,
        );

        return {
            itens: resultado.rows.map((linha) => this.reconstituir(linha)),
            totalItens: Number(resultadoContagem.rows[0]?.total ?? '0'),
        };
    }

    private reconstituir(linha: LinhaResponsavel): Responsavel {
        return Responsavel.reconstituir({
            id: linha.id,
            uuid: linha.uuid,
            nome: linha.nome,
            credenciais: linha.credenciais,
            setor: linha.setor,
        });
    }
}

export { ResponsaveisPostgres };
