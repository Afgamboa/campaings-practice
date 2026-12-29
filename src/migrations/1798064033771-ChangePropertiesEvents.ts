import type { MigrationInterface, QueryRunner } from "typeorm";

export class ChangePropertiesEvents1798064033771 implements MigrationInterface {
    name = 'ChangePropertiesEvents1798064033771'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_fcc08ec246c0ffc637e530c495"`);
        await queryRunner.query(`ALTER TABLE "outbox_events" DROP COLUMN "campaignId"`);
        await queryRunner.query(`ALTER TABLE "outbox_events" ADD "campaignId" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "outbox_events" DROP COLUMN "payload"`);
        await queryRunner.query(`ALTER TABLE "outbox_events" ADD "payload" jsonb NOT NULL`);
        await queryRunner.query(`CREATE INDEX "IDX_fcc08ec246c0ffc637e530c495" ON "outbox_events" ("campaignId") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_fcc08ec246c0ffc637e530c495"`);
        await queryRunner.query(`ALTER TABLE "outbox_events" DROP COLUMN "payload"`);
        await queryRunner.query(`ALTER TABLE "outbox_events" ADD "payload" json NOT NULL`);
        await queryRunner.query(`ALTER TABLE "outbox_events" DROP COLUMN "campaignId"`);
        await queryRunner.query(`ALTER TABLE "outbox_events" ADD "campaignId" character varying NOT NULL`);
        await queryRunner.query(`CREATE INDEX "IDX_fcc08ec246c0ffc637e530c495" ON "outbox_events" ("campaignId") `);
    }

}
