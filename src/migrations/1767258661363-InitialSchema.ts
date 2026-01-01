import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1767258661363 implements MigrationInterface {
    name = 'InitialSchema1767258661363'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "user" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "firstName" character varying NOT NULL, "lastName" character varying NOT NULL, "email" character varying NOT NULL, "birthdayDate" date NOT NULL, "timezoneId" character varying NOT NULL, "nextMessageScheduledAt" TIMESTAMP WITH TIME ZONE, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "isActive" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."message_log_status_enum" AS ENUM('PENDING', 'SENT', 'FAILED', 'RETRYING')`);
        await queryRunner.query(`CREATE TABLE "message_log" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "fullName" character varying NOT NULL, "scheduledSendTimeUtc" TIMESTAMP WITH TIME ZONE NOT NULL, "actualSendTimeUtc" TIMESTAMP WITH TIME ZONE, "status" "public"."message_log_status_enum" NOT NULL DEFAULT 'PENDING', "emailServiceResponse" text, "retriesAttempted" integer NOT NULL DEFAULT '0', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, CONSTRAINT "PK_f89fb3fddab953711137ce8b62c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "message_log" ADD CONSTRAINT "FK_40a4a05333c3282aaecd9ce2c6a" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "message_log" DROP CONSTRAINT "FK_40a4a05333c3282aaecd9ce2c6a"`);
        await queryRunner.query(`DROP TABLE "message_log"`);
        await queryRunner.query(`DROP TYPE "public"."message_log_status_enum"`);
        await queryRunner.query(`DROP TABLE "user"`);
    }

}
