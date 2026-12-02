import 'dotenv/config';
import 'reflect-metadata';

import { DataSource } from 'typeorm';

function requiredEnv(name: string): string {
    const value = process.env[name];

    if (!value) {
        throw new Error(`Environment variable ${name} is required.`);
    }

    return value;
}

const dbPort = Number(process.env.DB_PORT ?? 5432);

if (!Number.isInteger(dbPort) || dbPort < 1 || dbPort > 65535) {
    throw new Error('DB_PORT must be a valid port number.');
}

export const AppDataSource = new DataSource({
    type: 'postgres',

    host: requiredEnv('DB_HOST'),
    port: dbPort,
    database: requiredEnv('DB_DATABASE'),
    username: requiredEnv('DB_USERNAME'),
    password: requiredEnv('DB_PASSWORD'),

    entities: ['backend/src/**/*.entity.ts'],

    migrations: ['backend/src/database/migrations/*.ts'],

    synchronize: false,
    logging: false,
});
