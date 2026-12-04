import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateRecursosHospitalares1796307512844 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "recursos_hospitalares" (
                "id" SERIAL NOT NULL,
                "nome_recursos_id" INTEGER NOT NULL,
                "patrimonio" VARCHAR(50) NOT NULL,
                "disponivel" BOOLEAN NOT NULL DEFAULT TRUE,
                "descricao" TEXT,
                "localizacao" VARCHAR(150),
                "data_cadastro" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                "atualizado_em" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

                CONSTRAINT "PK_recursos_hospitalares"
                    PRIMARY KEY ("id"),

                CONSTRAINT "FK_recursos_nome"
                    FOREIGN KEY ("nome_recursos_id")
                    REFERENCES "nome_recursos" ("id")
                    ON DELETE RESTRICT,

                CONSTRAINT "UQ_recursos_patrimonio"
                    UNIQUE ("patrimonio")
            );
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP TABLE "recursos_hospitalares";
        `);
    }
}
