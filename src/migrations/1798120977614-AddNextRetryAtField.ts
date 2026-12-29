import type { MigrationInterface, QueryRunner } from "typeorm";

export class AddNextRetryAtField1798120977614 implements MigrationInterface {
    name = 'AddNextRetryAtField1798120977614'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "outbox_events" ADD "nextRetryAt" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "outbox_events" DROP COLUMN "nextRetryAt"`);
    }

}
