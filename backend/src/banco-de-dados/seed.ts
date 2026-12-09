import type { PoolClient } from 'pg';

import { poolPg } from '@/banco-de-dados/fonte-de-dados-pg';

interface RecursoSeed {
    nome: string;
    patrimonio: string;
    disponivel: boolean;
}

interface ResponsavelSeed {
    nome: string;
    credenciais: string;
    setor: string;
}

interface ReservaSeed {
    patrimonio: string;
    credenciais: string;
    procedimento: string;
    dataRetirada: string;
    dataDevolucao: string | null;
}

const recursos: RecursoSeed[] = [
    { nome: 'Sala cirurgia', patrimonio: 'sala001', disponivel: false },
    { nome: 'Sala raio-x', patrimonio: 'sala002', disponivel: false },
    { nome: 'Desfibrilador', patrimonio: 'de001', disponivel: true },
    { nome: 'Monitor multiparamétrico', patrimonio: 'mo001', disponivel: true },
    { nome: 'Bomba de infusão', patrimonio: 'bi001', disponivel: true },
];

const responsaveis: ResponsavelSeed[] = [
    { nome: 'Dr. Wellington Rubem', credenciais: 'CA235', setor: 'Cardiologia' },
    { nome: 'Dra. Aline Santos', credenciais: 'OB122', setor: 'Obstetricia' },
    { nome: 'Dr. Bruno Soares', credenciais: 'GI123', setor: 'Ginecologia' },
    { nome: 'Dra. Shirley Dantas', credenciais: 'PE232', setor: 'Pediatria' },
    { nome: 'Dr. Exemplo 05', credenciais: 'OR245', setor: 'Ortopedia' },
];

const reservas: ReservaSeed[] = [
    {
        patrimonio: 'sala001',
        credenciais: 'CA235',
        procedimento: 'Cirurgia geral',
        dataRetirada: '2026-12-07 08:00:00',
        dataDevolucao: null,
    },
    {
        patrimonio: 'sala002',
        credenciais: 'OB122',
        procedimento: 'Radiografia',
        dataRetirada: '2026-12-07 09:00:00',
        dataDevolucao: null,
    },
    {
        patrimonio: 'de001',
        credenciais: 'GI123',
        procedimento: 'Atendimento emergencial',
        dataRetirada: '2026-12-06 12:00:00',
        dataDevolucao: '2026-12-06 12:45:00',
    },
    {
        patrimonio: 'mo001',
        credenciais: 'PE232',
        procedimento: 'Monitorizacao continua',
        dataRetirada: '2026-12-05 13:15:00',
        dataDevolucao: '2026-12-05 15:10:00',
    },
    {
        patrimonio: 'bi001',
        credenciais: 'OR245',
        procedimento: 'Infusao medicamentosa',
        dataRetirada: '2026-12-03 08:30:00',
        dataDevolucao: '2026-12-03 11:15:00',
    },
];

async function inserirRecursos(cliente: PoolClient): Promise<void> {
    for (const recurso of recursos) {
        await cliente.query(
            `INSERT INTO recursos_hospitalares (nome, patrimonio, disponivel)
             VALUES ($1, $2, $3)
             ON CONFLICT (patrimonio) DO NOTHING`,
            [recurso.nome, recurso.patrimonio, recurso.disponivel],
        );
    }
}

async function inserirResponsaveis(cliente: PoolClient): Promise<void> {
    for (const responsavel of responsaveis) {
        await cliente.query(
            `INSERT INTO responsavel (nome, credenciais, setor)
             VALUES ($1, $2, $3)
             ON CONFLICT (credenciais) DO NOTHING`,
            [responsavel.nome, responsavel.credenciais, responsavel.setor],
        );
    }
}

async function inserirReservas(cliente: PoolClient): Promise<void> {
    for (const reserva of reservas) {
        await cliente.query(
            `INSERT INTO reservas (
                recurso_id,
                responsavel_id,
                procedimento,
                data_retirada,
                data_devolucao
             )
             SELECT recurso.id, responsavel.id, $3::VARCHAR(30), $4::TIMESTAMP, $5::TIMESTAMP
             FROM recursos_hospitalares AS recurso
             CROSS JOIN responsavel
             WHERE recurso.patrimonio = $1
                AND responsavel.credenciais = $2
                AND NOT EXISTS (
                    SELECT 1
                    FROM reservas AS existente
                    WHERE existente.recurso_id = recurso.id
                        AND existente.responsavel_id = responsavel.id
                        AND existente.procedimento = $3::VARCHAR(30)
                        AND existente.data_retirada = $4::TIMESTAMP
                )`,
            [
                reserva.patrimonio,
                reserva.credenciais,
                reserva.procedimento,
                reserva.dataRetirada,
                reserva.dataDevolucao,
            ],
        );
    }
}

interface LinhaResumo {
    tipo: string;
    uuid: string;
    chave: string;
}

async function imprimirResumo(cliente: PoolClient): Promise<void> {
    const resultado = await cliente.query<LinhaResumo>(`
        SELECT 'recurso' AS tipo, uuid, patrimonio AS chave FROM recursos_hospitalares
        UNION ALL
        SELECT 'responsavel' AS tipo, uuid, credenciais AS chave FROM responsavel
        UNION ALL
        SELECT 'reserva' AS tipo, uuid, procedimento AS chave FROM reservas
        ORDER BY 1, 3
    `);

    for (const linha of resultado.rows) {
        console.log(`  ${linha.tipo.padEnd(12)} ${linha.chave.padEnd(26)} ${linha.uuid}`);
    }
}

async function executarSeeds(): Promise<void> {
    const cliente = await poolPg.connect();

    try {
        await cliente.query('BEGIN');

        await inserirRecursos(cliente);
        await inserirResponsaveis(cliente);
        await inserirReservas(cliente);

        await cliente.query('COMMIT');

        console.log('Seeds aplicados.');

        await imprimirResumo(cliente);
    } catch (erro: unknown) {
        await cliente.query('ROLLBACK');
        throw erro;
    } finally {
        cliente.release();
        await poolPg.end();
    }
}

executarSeeds().catch((erro: unknown) => {
    console.error('Falha ao inserir seeds:', erro);

    process.exitCode = 1;
});
