import type { MigrationInterface, QueryRunner } from "typeorm";

export class CreateOutboxEvents1798059898395 implements MigrationInterface {
    name = 'CreateOutboxEvents1798059898395'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "outbox_events" ("eventId" SERIAL NOT NULL, "eventType" character varying NOT NULL, "campaignId" character varying NOT NULL, "payload" json NOT NULL, "status" character varying NOT NULL, "attempts" integer NOT NULL DEFAULT '0', "createAt" TIMESTAMP NOT NULL DEFAULT now(), "publishedAt" TIMESTAMP, CONSTRAINT "UQ_2e11b9ee3518231eeea21f93c44" UNIQUE ("eventId"), CONSTRAINT "PK_2e11b9ee3518231eeea21f93c44" PRIMARY KEY ("eventId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_fcc08ec246c0ffc637e530c495" ON "outbox_events" ("campaignId") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_fcc08ec246c0ffc637e530c495"`);
        await queryRunner.query(`DROP TABLE "outbox_events"`);
    }

}
