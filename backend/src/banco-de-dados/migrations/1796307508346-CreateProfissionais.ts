import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProfissionais1796307508346 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "profissionais" (
                "id" SERIAL NOT NULL,
                "equipe_id" INTEGER NOT NULL,
                "nome" VARCHAR(150) NOT NULL,
                "registro_profissional" VARCHAR(50) NOT NULL,
                "cargo" VARCHAR(100) NOT NULL,
                "ativo" BOOLEAN NOT NULL DEFAULT TRUE,

                CONSTRAINT "PK_profissionais"
                    PRIMARY KEY ("id"),

                CONSTRAINT "FK_profissionais_equipe"
                    FOREIGN KEY ("equipe_id")
                    REFERENCES "equipes" ("id")
                    ON DELETE RESTRICT,

                CONSTRAINT "UQ_profissionais_id_equipe"
                    UNIQUE ("id", "equipe_id")
            );
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP TABLE "profissionais";
        `);
    }
}
