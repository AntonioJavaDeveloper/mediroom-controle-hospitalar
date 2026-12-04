import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddResponsavelEquipeToEquipes1796307510654 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "equipes"
            ADD COLUMN "responsavel_equipe_id" INTEGER;
        `);

        await queryRunner.query(`
            ALTER TABLE "equipes"
            ADD CONSTRAINT "FK_equipes_responsavel"
            FOREIGN KEY ("responsavel_equipe_id", "id")
            REFERENCES "profissionais" ("id", "equipe_id")
            ON DELETE RESTRICT;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "equipes"
            DROP CONSTRAINT "FK_equipes_responsavel";
        `);

        await queryRunner.query(`
            ALTER TABLE "equipes"
            DROP COLUMN "responsavel_equipe_id";
        `);
    }
}
