import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTiposRecursos1796307400000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "tipos" (
                "id" SERIAL NOT NULL,
                "nome" VARCHAR(100) NOT NULL,
                "descricao" TEXT,

                CONSTRAINT "PK_tipos"
                    PRIMARY KEY ("id"),

                CONSTRAINT "UQ_tipos_nome"
                    UNIQUE ("nome")
            );
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP TABLE "tipos";
        `);
    }
}
