import type { MigrationBuilder } from 'node-pg-migrate';

/**
 * A migration inicial criou as tabelas sem a coluna `uuid`, mas o código
 * da aplicação identifica os registros por UUID (`buscarPorUuid`,
 * rotas `/:uuid`). Esta migration alinha o schema com o domínio e
 * restaura as restrições de integridade.
 */
export const up = (pgm: MigrationBuilder): void => {
    pgm.sql(`
        ALTER TABLE recursos_hospitalares
            ADD COLUMN uuid UUID NOT NULL DEFAULT gen_random_uuid(),
            ADD CONSTRAINT uq_recursos_hospitalares_uuid UNIQUE (uuid);

        ALTER TABLE responsavel
            ADD COLUMN uuid UUID NOT NULL DEFAULT gen_random_uuid(),
            ADD CONSTRAINT uq_responsavel_uuid UNIQUE (uuid);

        ALTER TABLE reservas
            ADD COLUMN uuid UUID NOT NULL DEFAULT gen_random_uuid(),
            ADD CONSTRAINT uq_reservas_uuid UNIQUE (uuid);

        ALTER TABLE reservas
            ADD CONSTRAINT chk_data_devolucao
            CHECK (data_devolucao IS NULL OR data_devolucao >= data_retirada);

        CREATE UNIQUE INDEX idx_reservas_recurso_ativo
            ON reservas (recurso_id)
            WHERE data_devolucao IS NULL;
    `);
};

export const down = (pgm: MigrationBuilder): void => {
    pgm.sql(`
        DROP INDEX IF EXISTS idx_reservas_recurso_ativo;

        ALTER TABLE reservas DROP CONSTRAINT IF EXISTS chk_data_devolucao;
        ALTER TABLE reservas DROP CONSTRAINT IF EXISTS uq_reservas_uuid;
        ALTER TABLE reservas DROP COLUMN IF EXISTS uuid;

        ALTER TABLE responsavel DROP CONSTRAINT IF EXISTS uq_responsavel_uuid;
        ALTER TABLE responsavel DROP COLUMN IF EXISTS uuid;

        ALTER TABLE recursos_hospitalares DROP CONSTRAINT IF EXISTS uq_recursos_hospitalares_uuid;
        ALTER TABLE recursos_hospitalares DROP COLUMN IF EXISTS uuid;
    `);
};
