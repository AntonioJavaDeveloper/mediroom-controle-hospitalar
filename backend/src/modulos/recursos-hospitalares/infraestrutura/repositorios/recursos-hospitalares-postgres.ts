import type { Pool, PoolClient, QueryResultRow } from 'pg';

import { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';

import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';
import type { CodigoPatrimonio } from '@/modulos/recursos-hospitalares/dominio/objetos-de-valor/codigo-patrimonio';
import type { ResultadoPaginado } from '@/compartilhado/dominio/repositorios/resultado-paginado';

interface LinhaRecursoHospitalar extends QueryResultRow {
    id: number;
    uuid: string;
    nome: string;
    patrimonio: string;
    disponivel: boolean;
}

interface LinhaExistencia extends QueryResultRow {
    existe: boolean;
}

interface LinhaContagem extends QueryResultRow {
    total: string;
}

const COLUNAS_RECURSO = `
    id,
    uuid,
    nome,
    patrimonio,
    disponivel
`;

class RecursosHospitalaresPostgres implements RecursosHospitalares {
    constructor(private readonly conexao: Pool | PoolClient) {}

    async salvar(recurso: RecursoHospitalar): Promise<RecursoHospitalar> {
        const resultado = await this.conexao.query<LinhaRecursoHospitalar>(
            `
                INSERT INTO recursos_hospitalares (
                    nome,
                    patrimonio,
                    disponivel
                )
                VALUES ($1, $2, $3)
                RETURNING ${COLUNAS_RECURSO}
            `,
            [recurso.obterNome(), recurso.obterPatrimonio().obterValor(), recurso.estaDisponivel()],
        );

        const linha = resultado.rows[0];

        if (!linha) {
            throw new Error('Não foi possível cadastrar o recurso hospitalar.');
        }

        return this.reconstituir(linha);
    }

    async atualizar(recurso: RecursoHospitalar): Promise<RecursoHospitalar | null> {
        const uuid = recurso.obterUuid();

        if (uuid === null) {
            return null;
        }

        const resultado = await this.conexao.query<LinhaRecursoHospitalar>(
            `
                UPDATE recursos_hospitalares
                SET
                    nome = $2,
                    patrimonio = $3,
                    disponivel = $4
                WHERE uuid = $1
                RETURNING ${COLUNAS_RECURSO}
            `,
            [
                uuid,
                recurso.obterNome(),
                recurso.obterPatrimonio().obterValor(),
                recurso.estaDisponivel(),
            ],
        );

        const linha = resultado.rows[0];

        return linha ? this.reconstituir(linha) : null;
    }

    async excluir(uuid: string): Promise<boolean> {
        const resultado = await this.conexao.query(
            `
                DELETE FROM recursos_hospitalares
                WHERE uuid = $1
                RETURNING id
            `,
            [uuid],
        );

        return resultado.rowCount !== null && resultado.rowCount > 0;
    }

    async buscarPorIdInterno(id: number): Promise<RecursoHospitalar | null> {
        const resultado = await this.conexao.query<LinhaRecursoHospitalar>(
            `
                SELECT ${COLUNAS_RECURSO}
                FROM recursos_hospitalares
                WHERE id = $1
            `,
            [id],
        );

        const linha = resultado.rows[0];

        return linha ? this.reconstituir(linha) : null;
    }

    async buscarPorIdInternoParaAtualizacao(id: number): Promise<RecursoHospitalar | null> {
        const resultado = await this.conexao.query<LinhaRecursoHospitalar>(
            `
                SELECT ${COLUNAS_RECURSO}
                FROM recursos_hospitalares
                WHERE id = $1
                FOR UPDATE
            `,
            [id],
        );

        const linha = resultado.rows[0];

        return linha ? this.reconstituir(linha) : null;
    }

    async buscarPorUuid(uuid: string): Promise<RecursoHospitalar | null> {
        const resultado = await this.conexao.query<LinhaRecursoHospitalar>(
            `
                SELECT ${COLUNAS_RECURSO}
                FROM recursos_hospitalares
                WHERE uuid = $1
            `,
            [uuid],
        );

        const linha = resultado.rows[0];

        return linha ? this.reconstituir(linha) : null;
    }

    async buscarPorUuidParaAtualizacao(uuid: string): Promise<RecursoHospitalar | null> {
        const resultado = await this.conexao.query<LinhaRecursoHospitalar>(
            `
                SELECT ${COLUNAS_RECURSO}
                FROM recursos_hospitalares
                WHERE uuid = $1
                FOR UPDATE
            `,
            [uuid],
        );

        const linha = resultado.rows[0];

        return linha ? this.reconstituir(linha) : null;
    }

    async buscarPorPatrimonio(patrimonio: CodigoPatrimonio): Promise<RecursoHospitalar | null> {
        const resultado = await this.conexao.query<LinhaRecursoHospitalar>(
            `
                SELECT ${COLUNAS_RECURSO}
                FROM recursos_hospitalares
                WHERE patrimonio = $1
            `,
            [patrimonio.obterValor()],
        );

        const linha = resultado.rows[0];

        return linha ? this.reconstituir(linha) : null;
    }

    async existeComPatrimonio(patrimonio: CodigoPatrimonio, ignorarId?: number): Promise<boolean> {
        const resultado = await this.conexao.query<LinhaExistencia>(
            `
                SELECT EXISTS (
                    SELECT 1
                    FROM recursos_hospitalares
                    WHERE patrimonio = $1
                      AND ($2::integer IS NULL OR id <> $2)
                ) AS existe
            `,
            [patrimonio.obterValor(), ignorarId ?? null],
        );

        return resultado.rows[0]?.existe ?? false;
    }

    async listar(
        deslocamento: number,
        limite: number,
    ): Promise<ResultadoPaginado<RecursoHospitalar>> {
        const resultado = await this.conexao.query<LinhaRecursoHospitalar>(
            `
            SELECT ${COLUNAS_RECURSO}
            FROM recursos_hospitalares
            ORDER BY id
            LIMIT $1
            OFFSET $2
        `,
            [limite, deslocamento],
        );

        const resultadoContagem = await this.conexao.query<LinhaContagem>(
            `
            SELECT COUNT(*) AS total
            FROM recursos_hospitalares
        `,
        );

        return {
            itens: resultado.rows.map((linha) => this.reconstituir(linha)),
            totalItens: Number(resultadoContagem.rows[0]?.total ?? '0'),
        };
    }

    private reconstituir(linha: LinhaRecursoHospitalar): RecursoHospitalar {
        return RecursoHospitalar.reconstituir({
            id: linha.id,
            uuid: linha.uuid,
            nome: linha.nome,
            patrimonio: linha.patrimonio,
            disponivel: linha.disponivel,
        });
    }
}

export { RecursosHospitalaresPostgres };
