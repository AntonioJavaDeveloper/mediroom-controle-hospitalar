import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateEquipes1796307506213 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "equipes" (
                "id" SERIAL NOT NULL,
                "nome" VARCHAR(150) NOT NULL,
                "setor" VARCHAR(100) NOT NULL,
                "ativa" BOOLEAN NOT NULL DEFAULT TRUE,

                CONSTRAINT "PK_equipes"
                    PRIMARY KEY ("id")
            );
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP TABLE "equipes";
        `);
    }
}
