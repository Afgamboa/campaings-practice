import type { MigrationInterface, QueryRunner } from "typeorm";

export class AddUnique1797964496456 implements MigrationInterface {
    name = 'AddUnique1797964496456'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "campaigns" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "description" character varying NOT NULL, "idempotencyKey" character varying NOT NULL, CONSTRAINT "UQ_4b017933c6aaacf077a2dcd2e30" UNIQUE ("idempotencyKey"), CONSTRAINT "PK_831e3fcd4fc45b4e4c3f57a9ee4" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "campaigns"`);
    }

}
