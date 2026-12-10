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
    /** Minutos atrás em relação ao momento em que o seed roda. */
    retiradaHaMinutos: number;
    /** `null` = reserva ainda em uso. */
    devolucaoHaMinutos: number | null;
}

// Salas usam o prefixo PAT-SC- (o frontend identifica "sala" por ele);
// equipamentos usam PAT-EQ-. Os campos respeitam os limites do schema
// (nome ≤ 50, patrimônio ≤ 20, credenciais ≤ 10, procedimento ≤ 30).
const recursos: RecursoSeed[] = [
    { nome: 'Sala Cirúrgica 01', patrimonio: 'PAT-SC-001', disponivel: false },
    { nome: 'Sala Cirúrgica 02', patrimonio: 'PAT-SC-002', disponivel: true },
    { nome: 'Sala Cirúrgica 03', patrimonio: 'PAT-SC-003', disponivel: true },
    { nome: 'Sala de Recuperação', patrimonio: 'PAT-SC-004', disponivel: true },
    { nome: 'Sala de Endoscopia', patrimonio: 'PAT-SC-005', disponivel: true },
    { nome: 'Desfibrilador', patrimonio: 'PAT-EQ-001', disponivel: true },
    { nome: 'Monitor multiparamétrico', patrimonio: 'PAT-EQ-002', disponivel: false },
    { nome: 'Bomba de infusão', patrimonio: 'PAT-EQ-003', disponivel: false },
    { nome: 'Ventilador pulmonar', patrimonio: 'PAT-EQ-004', disponivel: true },
    { nome: 'Ultrassom portátil', patrimonio: 'PAT-EQ-005', disponivel: true },
    { nome: 'Eletrocardiógrafo', patrimonio: 'PAT-EQ-006', disponivel: true },
    { nome: 'Aspirador cirúrgico', patrimonio: 'PAT-EQ-007', disponivel: true },
];

const responsaveis: ResponsavelSeed[] = [
    { nome: 'Dra. Camila Torres', credenciais: 'CRM12345', setor: 'Cardiologia' },
    { nome: 'Dr. Wellington Rubem', credenciais: 'CRM23456', setor: 'Cardiologia' },
    { nome: 'Dra. Aline Santos', credenciais: 'COREN1122', setor: 'Obstetrícia' },
    { nome: 'Dr. Bruno Soares', credenciais: 'CRM67890', setor: 'Ginecologia' },
    { nome: 'Dra. Shirley Dantas', credenciais: 'COREN3344', setor: 'Pediatria' },
    { nome: 'Dr. Rafael Oliveira', credenciais: 'CRM24680', setor: 'Clínica Médica' },
    { nome: 'Enf. Juliana Santos', credenciais: 'COREN5566', setor: 'Centro Cirúrgico' },
    { nome: 'Enfª. Patrícia Lima', credenciais: 'COREN7788', setor: 'UTI Adulto' },
];

const reservas: ReservaSeed[] = [
    // Em uso agora (uma por recurso, por causa do índice único de reserva ativa)
    {
        patrimonio: 'PAT-SC-001',
        credenciais: 'CRM23456',
        procedimento: 'Cirurgia geral',
        retiradaHaMinutos: 120,
        devolucaoHaMinutos: null,
    },
    {
        patrimonio: 'PAT-EQ-002',
        credenciais: 'CRM12345',
        procedimento: 'Monitorização contínua',
        retiradaHaMinutos: 65,
        devolucaoHaMinutos: null,
    },
    {
        patrimonio: 'PAT-EQ-003',
        credenciais: 'COREN5566',
        procedimento: 'Infusão medicamentosa',
        retiradaHaMinutos: 20,
        devolucaoHaMinutos: null,
    },

    // Devoluções de hoje
    {
        patrimonio: 'PAT-EQ-001',
        credenciais: 'CRM67890',
        procedimento: 'Atendimento de emergência',
        retiradaHaMinutos: 300,
        devolucaoHaMinutos: 255,
    },
    {
        patrimonio: 'PAT-EQ-006',
        credenciais: 'CRM12345',
        procedimento: 'Cardioversão elétrica',
        retiradaHaMinutos: 420,
        devolucaoHaMinutos: 385,
    },

    // Dias anteriores
    {
        patrimonio: 'PAT-SC-001',
        credenciais: 'CRM23456',
        procedimento: 'Cirurgia ortopédica',
        retiradaHaMinutos: 1980,
        devolucaoHaMinutos: 1915,
    },
    {
        patrimonio: 'PAT-SC-003',
        credenciais: 'COREN1122',
        procedimento: 'Cesariana',
        retiradaHaMinutos: 1800,
        devolucaoHaMinutos: 1690,
    },
    {
        patrimonio: 'PAT-EQ-004',
        credenciais: 'COREN7788',
        procedimento: 'Ventilação mecânica',
        retiradaHaMinutos: 1560,
        devolucaoHaMinutos: 1440,
    },
    {
        patrimonio: 'PAT-EQ-005',
        credenciais: 'CRM24680',
        procedimento: 'Ultrassonografia abdominal',
        retiradaHaMinutos: 3000,
        devolucaoHaMinutos: 2940,
    },
    {
        patrimonio: 'PAT-SC-004',
        credenciais: 'COREN5566',
        procedimento: 'Pós-operatório imediato',
        retiradaHaMinutos: 3120,
        devolucaoHaMinutos: 3000,
    },
    {
        patrimonio: 'PAT-EQ-007',
        credenciais: 'CRM24680',
        procedimento: 'Aspiração de vias aéreas',
        retiradaHaMinutos: 4500,
        devolucaoHaMinutos: 4440,
    },
    {
        patrimonio: 'PAT-SC-002',
        credenciais: 'CRM23456',
        procedimento: 'Cirurgia geral',
        retiradaHaMinutos: 5880,
        devolucaoHaMinutos: 5760,
    },
    {
        patrimonio: 'PAT-EQ-001',
        credenciais: 'CRM67890',
        procedimento: 'Atendimento de emergência',
        retiradaHaMinutos: 7200,
        devolucaoHaMinutos: 7140,
    },
];

async function limparDados(cliente: PoolClient): Promise<void> {
    // O seed é de desenvolvimento: recomeça do zero para os dados
    // baterem com as datas relativas calculadas abaixo.
    await cliente.query(
        'TRUNCATE TABLE reservas, responsavel, recursos_hospitalares RESTART IDENTITY CASCADE',
    );
}

async function inserirRecursos(cliente: PoolClient): Promise<void> {
    for (const recurso of recursos) {
        await cliente.query(
            `INSERT INTO recursos_hospitalares (nome, patrimonio, disponivel)
             VALUES ($1, $2, $3)`,
            [recurso.nome, recurso.patrimonio, recurso.disponivel],
        );
    }
}

async function inserirResponsaveis(cliente: PoolClient): Promise<void> {
    for (const responsavel of responsaveis) {
        await cliente.query(
            `INSERT INTO responsavel (nome, credenciais, setor)
             VALUES ($1, $2, $3)`,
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
             SELECT recurso.id,
                    responsavel.id,
                    $3::VARCHAR(30),
                    CURRENT_TIMESTAMP - ($4::INT * INTERVAL '1 minute'),
                    CASE
                        WHEN $5::INT IS NULL THEN NULL
                        ELSE CURRENT_TIMESTAMP - ($5::INT * INTERVAL '1 minute')
                    END
             FROM recursos_hospitalares AS recurso
             CROSS JOIN responsavel
             WHERE recurso.patrimonio = $1
                AND responsavel.credenciais = $2`,
            [
                reserva.patrimonio,
                reserva.credenciais,
                reserva.procedimento,
                reserva.retiradaHaMinutos,
                reserva.devolucaoHaMinutos,
            ],
        );
    }
}

async function sincronizarDisponibilidade(cliente: PoolClient): Promise<void> {
    // Fonte da verdade é a reserva ativa: recurso com reserva aberta fica
    // indisponível, os demais voltam a ficar disponíveis.
    await cliente.query(`
        UPDATE recursos_hospitalares AS recurso
        SET disponivel = NOT EXISTS (
            SELECT 1
            FROM reservas AS reserva
            WHERE reserva.recurso_id = recurso.id
                AND reserva.data_devolucao IS NULL
        )
    `);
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

        await limparDados(cliente);
        await inserirRecursos(cliente);
        await inserirResponsaveis(cliente);
        await inserirReservas(cliente);
        await sincronizarDisponibilidade(cliente);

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
