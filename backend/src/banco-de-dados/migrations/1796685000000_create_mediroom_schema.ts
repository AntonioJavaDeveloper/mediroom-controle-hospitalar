import type { MigrationBuilder } from 'node-pg-migrate';

export const up = (pgm: MigrationBuilder): void => {
    pgm.sql(`
        CREATE TABLE recursos_hospitalares (
            id SERIAL PRIMARY KEY,
            nome VARCHAR(50) NOT NULL,
            patrimonio VARCHAR(20) UNIQUE NOT NULL,
            disponivel BOOLEAN NOT NULL DEFAULT TRUE
        );

        CREATE TABLE responsavel (
            id SERIAL PRIMARY KEY,
            nome VARCHAR(50) NOT NULL,
            credenciais VARCHAR(10) NOT NULL UNIQUE,
            setor VARCHAR(50) NOT NULL
        );

        CREATE TABLE reservas (
            id SERIAL PRIMARY KEY,
            recurso_id INTEGER NOT NULL REFERENCES recursos_hospitalares(id),
            responsavel_id INTEGER NOT NULL REFERENCES responsavel(id),
            procedimento VARCHAR(30) NOT NULL,
            data_retirada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            data_devolucao TIMESTAMP
        );
    `);
};

export const down = (pgm: MigrationBuilder): void => {
    pgm.sql(`
        DROP TABLE reservas;
        DROP TABLE responsavel;
        DROP TABLE recursos_hospitalares;
    `);
};
