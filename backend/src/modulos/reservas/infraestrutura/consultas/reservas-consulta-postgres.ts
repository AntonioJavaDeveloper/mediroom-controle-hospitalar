import type { Pool, PoolClient, QueryResultRow } from 'pg';

import type { ResultadoPaginado } from '@/compartilhado/dominio/repositorios/resultado-paginado';
import type { ConsultasReservas } from '@/modulos/reservas/aplicacao/contratos/consultas-reservas';
import type { ReservaConsulta } from '@/modulos/reservas/aplicacao/dtos/reserva-consulta';

interface LinhaReservaConsulta extends QueryResultRow {
    uuid: string;
    recursoUuid: string;
    responsavelUuid: string;
    procedimento: string;
    dataRetirada: Date;
    dataDevolucao: Date | null;
    ativa: boolean;
}

interface LinhaContagem extends QueryResultRow {
    total: string;
}

const COLUNAS_RESERVA_CONSULTA = `
    r.uuid,
    rh.uuid AS "recursoUuid",
    resp.uuid AS "responsavelUuid",
    r.procedimento,
    r.data_retirada AS "dataRetirada",
    r.data_devolucao AS "dataDevolucao",
    (r.data_devolucao IS NULL) AS ativa
`;

export class ReservasConsultaPostgres implements ConsultasReservas {
    constructor(private readonly conexao: Pool | PoolClient) {}

    async buscarPorUuid(uuid: string): Promise<ReservaConsulta | null> {
        const resultado = await this.conexao.query<LinhaReservaConsulta>(
            `
                SELECT ${COLUNAS_RESERVA_CONSULTA}
                FROM reservas r
                INNER JOIN recursos_hospitalares rh
                    ON rh.id = r.recurso_id
                INNER JOIN responsavel resp
                    ON resp.id = r.responsavel_id
                WHERE r.uuid = $1
            `,
            [uuid],
        );

        const linha = resultado.rows[0];

        return linha ? this.mapear(linha) : null;
    }

    async listar(
        deslocamento: number,
        limite: number,
    ): Promise<ResultadoPaginado<ReservaConsulta>> {
        const resultado = await this.conexao.query<LinhaReservaConsulta>(
            `
                SELECT ${COLUNAS_RESERVA_CONSULTA}
                FROM reservas r
                INNER JOIN recursos_hospitalares rh
                    ON rh.id = r.recurso_id
                INNER JOIN responsavel resp
                    ON resp.id = r.responsavel_id
                ORDER BY r.id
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
            itens: resultado.rows.map((linha) => this.mapear(linha)),
            totalItens: Number(resultadoContagem.rows[0]?.total ?? '0'),
        };
    }

    private mapear(linha: LinhaReservaConsulta): ReservaConsulta {
        return {
            uuid: linha.uuid,
            recursoUuid: linha.recursoUuid,
            responsavelUuid: linha.responsavelUuid,
            procedimento: linha.procedimento,
            dataRetirada: linha.dataRetirada,
            dataDevolucao: linha.dataDevolucao,
            ativa: linha.ativa,
        };
    }
}
