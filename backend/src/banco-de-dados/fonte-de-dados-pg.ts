import 'dotenv/config';

import { Pool } from 'pg';

function requiredEnv(name: string): string {
    const value = process.env[name];

    if (!value) {
        throw new Error(`A variável de ambiente ${name} é obrigatória.`);
    }

    return value;
}

const dbPort = Number(process.env.DB_PORT ?? 5432);

if (!Number.isInteger(dbPort) || dbPort < 1 || dbPort > 65535) {
    throw new Error('DB_PORT deve ser uma porta TCP válida.');
}

export const configuracaoPg = {
    host: requiredEnv('DB_HOST'),
    port: dbPort,
    user: requiredEnv('DB_USERNAME'),
    password: requiredEnv('DB_PASSWORD'),
    database: requiredEnv('DB_DATABASE'),
};

export const poolPg = new Pool({
    ...configuracaoPg,

    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
});
