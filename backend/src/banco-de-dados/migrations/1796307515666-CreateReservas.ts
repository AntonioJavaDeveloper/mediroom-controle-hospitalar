import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateReservas1796307515666 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "reservas" (
                "id" SERIAL NOT NULL,
                "recurso_id" INTEGER NOT NULL,
                "equipe_id" INTEGER NOT NULL,
                "profissional_retirada_id" INTEGER NOT NULL,
                "profissional_devolucao_id" INTEGER,
                "procedimento" VARCHAR(200) NOT NULL,
                "data_retirada" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                "data_devolucao" TIMESTAMP,
                "previsao_devolucao" TIMESTAMP,

                CONSTRAINT "PK_reservas"
                    PRIMARY KEY ("id"),

                CONSTRAINT "FK_reservas_recurso"
                    FOREIGN KEY ("recurso_id")
                    REFERENCES "recursos_hospitalares" ("id")
                    ON DELETE RESTRICT,

                CONSTRAINT "FK_reservas_equipe"
                    FOREIGN KEY ("equipe_id")
                    REFERENCES "equipes" ("id")
                    ON DELETE RESTRICT,

                CONSTRAINT "FK_reservas_profissional_retirada"
                    FOREIGN KEY ("profissional_retirada_id", "equipe_id")
                    REFERENCES "profissionais" ("id", "equipe_id")
                    ON DELETE RESTRICT,

                CONSTRAINT "FK_reservas_profissional_devolucao"
                    FOREIGN KEY ("profissional_devolucao_id")
                    REFERENCES "profissionais" ("id")
                    ON DELETE RESTRICT,

                CONSTRAINT "CK_reservas_data_devolucao"
                    CHECK (
                        "data_devolucao" IS NULL
                        OR "data_devolucao" >= "data_retirada"
                    )
            );
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX "UQ_reservas_recurso_ativo"
            ON "reservas" ("recurso_id")
            WHERE "data_devolucao" IS NULL;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP INDEX "UQ_reservas_recurso_ativo";
        `);

        await queryRunner.query(`
            DROP TABLE "reservas";
        `);
    }
}
