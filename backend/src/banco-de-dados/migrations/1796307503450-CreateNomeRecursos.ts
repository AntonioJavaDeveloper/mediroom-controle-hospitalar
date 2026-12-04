import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateNomeRecursos1796307503450 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "nome_recursos" (
                "id" SERIAL NOT NULL,
                "tipo_id" INTEGER NOT NULL,
                "nome" VARCHAR(120) NOT NULL,
                "descricao" TEXT,

                CONSTRAINT "PK_nome_recursos"
                    PRIMARY KEY ("id"),

                CONSTRAINT "UQ_nome_recursos_nome"
                    UNIQUE ("nome"),

                CONSTRAINT "FK_nome_recursos_tipo"
                    FOREIGN KEY ("tipo_id")
                    REFERENCES "tipos" ("id")
                    ON DELETE RESTRICT
            );
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP TABLE "nome_recursos";
        `);
    }
}
