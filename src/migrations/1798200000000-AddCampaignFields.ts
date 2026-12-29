import type { MigrationInterface, QueryRunner } from "typeorm";

export class AddCampaignFields1798200000000 implements MigrationInterface {
    name = 'AddCampaignFields1798200000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "campaigns" RENAME COLUMN "name" TO "campaignName"`);
        await queryRunner.query(`ALTER TABLE "campaigns" DROP COLUMN "description"`);
        await queryRunner.query(`ALTER TABLE "campaigns" ADD "sellerId" integer NOT NULL DEFAULT 0`);
        await queryRunner.query(`ALTER TABLE "campaigns" ADD "amount" integer NOT NULL DEFAULT 0`);
        await queryRunner.query(`ALTER TABLE "campaigns" ADD "currency" character varying(3) NOT NULL DEFAULT 'CLP'`);
        await queryRunner.query(`ALTER TABLE "campaigns" ADD "status" character varying NOT NULL DEFAULT 'ACTIVE'`);
        await queryRunner.query(`ALTER TABLE "campaigns" ADD "startCampaignDate" TIMESTAMPTZ NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "campaigns" ADD "expiredCampaignDate" TIMESTAMPTZ NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "campaigns" ADD "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()`);
        for (const column of ['sellerId', 'amount', 'currency', 'status', 'startCampaignDate', 'expiredCampaignDate']) {
            await queryRunner.query(`ALTER TABLE "campaigns" ALTER COLUMN "${column}" DROP DEFAULT`);
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        for (const column of ['createdAt', 'expiredCampaignDate', 'startCampaignDate', 'status', 'currency', 'amount', 'sellerId']) {
            await queryRunner.query(`ALTER TABLE "campaigns" DROP COLUMN "${column}"`);
        }
        await queryRunner.query(`ALTER TABLE "campaigns" ADD "description" character varying NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "campaigns" RENAME COLUMN "campaignName" TO "name"`);
    }
}
