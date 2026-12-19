import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1797657993688 implements MigrationInterface {
    name = 'InitialSchema1797657993688'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "booking_status" ("booking_status_id" SMALLSERIAL NOT NULL, "status_name" character varying(20) NOT NULL, CONSTRAINT "UQ_3559a13e43144872fd3bb4b3ff4" UNIQUE ("status_name"), CONSTRAINT "PK_7a2da9eb4732a672fc1cc1f154e" PRIMARY KEY ("booking_status_id"))`);
        await queryRunner.query(`CREATE TABLE "roles" ("role_id" SMALLSERIAL NOT NULL, "role_name" character varying(20) NOT NULL, CONSTRAINT "UQ_ac35f51a0f17e3e1fe121126039" UNIQUE ("role_name"), CONSTRAINT "PK_09f4c8130b54f35925588a37b6a" PRIMARY KEY ("role_id"))`);
        await queryRunner.query(`CREATE TABLE "users" ("user_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(100) NOT NULL, "email" character varying(254) NOT NULL, "password_hash" character varying NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "role_id" smallint NOT NULL, CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_96aac72f1574b88752e9fb00089" PRIMARY KEY ("user_id"))`);
        await queryRunner.query(`CREATE TABLE "courses" ("course_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "slug" character varying(120) NOT NULL, "title" character varying(160) NOT NULL, "description" text NOT NULL, "level" character varying(40) NOT NULL, "duration" character varying(60) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_a3bb2d01cfa0f95bc5e034e1b7a" UNIQUE ("slug"), CONSTRAINT "PK_42dc69837b2e7bc603686ddaf53" PRIMARY KEY ("course_id"))`);
        await queryRunner.query(`CREATE TABLE "bookings" ("booking_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "starts_at" TIMESTAMP WITH TIME ZONE NOT NULL, "meeting_url" character varying(2048), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "student_id" uuid NOT NULL, "tutor_id" uuid NOT NULL, "course_id" uuid NOT NULL, "booking_status_id" smallint NOT NULL, CONSTRAINT "PK_7ff0b5d1ab3fea22169440436f2" PRIMARY KEY ("booking_id"))`);
        await queryRunner.query(`CREATE TABLE "lessons" ("lesson_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying(160) NOT NULL, "content" text NOT NULL, "position" integer NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "course_id" uuid NOT NULL, CONSTRAINT "UQ_765d7de9ac3322c674bc92f3769" UNIQUE ("course_id", "position"), CONSTRAINT "PK_738fd696873afdde0c2ee567a01" PRIMARY KEY ("lesson_id"))`);
        await queryRunner.query(`CREATE TABLE "enrollment_status" ("status_id" SMALLSERIAL NOT NULL, "status_name" character varying(20) NOT NULL, CONSTRAINT "UQ_3fcc7188b62acc5a76c2b02c447" UNIQUE ("status_name"), CONSTRAINT "PK_31546688c1d2a3e8981274a5d56" PRIMARY KEY ("status_id"))`);
        await queryRunner.query(`CREATE TABLE "enrollments" ("enrollment_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "enrolled_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "student_id" uuid NOT NULL, "course_id" uuid NOT NULL, "status_id" smallint NOT NULL, CONSTRAINT "UQ_850389020f5faddd405e2792634" UNIQUE ("student_id", "course_id"), CONSTRAINT "PK_3e9102cadbf8e3aaabc5acc6042" PRIMARY KEY ("enrollment_id"))`);
        await queryRunner.query(`CREATE TABLE "lesson_progress" ("progress_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "completed" boolean NOT NULL DEFAULT false, "completed_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "enrollment_id" uuid NOT NULL, "lesson_id" uuid NOT NULL, CONSTRAINT "UQ_db0cdb221e98de3ff32470ecfed" UNIQUE ("enrollment_id", "lesson_id"), CONSTRAINT "PK_8d0400f6a6ffab579f723aebcb8" PRIMARY KEY ("progress_id"))`);
        await queryRunner.query(`CREATE TABLE "feedback" ("feedback_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "rating" smallint NOT NULL, "comment" text, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "booking_id" uuid NOT NULL, CONSTRAINT "REL_93b45a1a076b08fc6055a94bd9" UNIQUE ("booking_id"), CONSTRAINT "CHK_08628264603dd429f79bfdcf0b" CHECK ("rating" BETWEEN 1 AND 5), CONSTRAINT "PK_05e0741767903afe9fca96d1e9d" PRIMARY KEY ("feedback_id"))`);
        await queryRunner.query(`CREATE TABLE "payment_methods" ("method_id" SMALLSERIAL NOT NULL, "method_name" character varying(30) NOT NULL, CONSTRAINT "UQ_a10aba504bf0bb2484d0f565ea0" UNIQUE ("method_name"), CONSTRAINT "PK_7619771d58bef4c1f5e0181da6f" PRIMARY KEY ("method_id"))`);
        await queryRunner.query(`CREATE TABLE "payment_status" ("pay_status_id" SMALLSERIAL NOT NULL, "status_name" character varying(20) NOT NULL, CONSTRAINT "UQ_3bb967ebd57d702269587742b03" UNIQUE ("status_name"), CONSTRAINT "PK_8441ed9ae947866ab03cc4854e2" PRIMARY KEY ("pay_status_id"))`);
        await queryRunner.query(`CREATE TABLE "payments" ("payment_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "amount" numeric(10,2) NOT NULL, "paid_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "booking_id" uuid NOT NULL, "method_id" smallint NOT NULL, "pay_status_id" smallint NOT NULL, CONSTRAINT "PK_8866a3cfff96b8e17c2b204aae0" PRIMARY KEY ("payment_id"))`);
        await queryRunner.query(`CREATE TABLE "user_profiles" ("profile_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "program" character varying(10), "year_level" smallint, "bio" text, "avatar_url" character varying(2048), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "user_id" uuid NOT NULL, CONSTRAINT "REL_6ca9503d77ae39b4b5a6cc3ba8" UNIQUE ("user_id"), CONSTRAINT "PK_acac04b2506d607942b566710e1" PRIMARY KEY ("profile_id"))`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_a2cecd1a3531c0b041e29ba46e1" FOREIGN KEY ("role_id") REFERENCES "roles"("role_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "FK_802239bcb6f913e1b959ee587ba" FOREIGN KEY ("student_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "FK_fea901986f96ffe49a6714cc922" FOREIGN KEY ("tutor_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "FK_04cf09343b3011a17331daedc23" FOREIGN KEY ("course_id") REFERENCES "courses"("course_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "FK_41aac9c49f2f9ea9896a2660b87" FOREIGN KEY ("booking_status_id") REFERENCES "booking_status"("booking_status_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lessons" ADD CONSTRAINT "FK_3c4e299cf8ed04093935e2e22fe" FOREIGN KEY ("course_id") REFERENCES "courses"("course_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "enrollments" ADD CONSTRAINT "FK_307813fe255896d6ebf3e6cd55c" FOREIGN KEY ("student_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "enrollments" ADD CONSTRAINT "FK_b79d0bf01779fdf9cfb6b092af3" FOREIGN KEY ("course_id") REFERENCES "courses"("course_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "enrollments" ADD CONSTRAINT "FK_2baf0aec0beeb4940f810065187" FOREIGN KEY ("status_id") REFERENCES "enrollment_status"("status_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lesson_progress" ADD CONSTRAINT "FK_2374c15822383f7e5362e27d417" FOREIGN KEY ("enrollment_id") REFERENCES "enrollments"("enrollment_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lesson_progress" ADD CONSTRAINT "FK_980e74721039ebe210fee2eeca2" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("lesson_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "feedback" ADD CONSTRAINT "FK_93b45a1a076b08fc6055a94bd9d" FOREIGN KEY ("booking_id") REFERENCES "bookings"("booking_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_e86edf76dc2424f123b9023a2b2" FOREIGN KEY ("booking_id") REFERENCES "bookings"("booking_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_9200663684b981a7bd078895a0c" FOREIGN KEY ("method_id") REFERENCES "payment_methods"("method_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_8a37b5413d55b4aee0292a4cb5d" FOREIGN KEY ("pay_status_id") REFERENCES "payment_status"("pay_status_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_profiles" ADD CONSTRAINT "FK_6ca9503d77ae39b4b5a6cc3ba88" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_profiles" DROP CONSTRAINT "FK_6ca9503d77ae39b4b5a6cc3ba88"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "FK_8a37b5413d55b4aee0292a4cb5d"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "FK_9200663684b981a7bd078895a0c"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "FK_e86edf76dc2424f123b9023a2b2"`);
        await queryRunner.query(`ALTER TABLE "feedback" DROP CONSTRAINT "FK_93b45a1a076b08fc6055a94bd9d"`);
        await queryRunner.query(`ALTER TABLE "lesson_progress" DROP CONSTRAINT "FK_980e74721039ebe210fee2eeca2"`);
        await queryRunner.query(`ALTER TABLE "lesson_progress" DROP CONSTRAINT "FK_2374c15822383f7e5362e27d417"`);
        await queryRunner.query(`ALTER TABLE "enrollments" DROP CONSTRAINT "FK_2baf0aec0beeb4940f810065187"`);
        await queryRunner.query(`ALTER TABLE "enrollments" DROP CONSTRAINT "FK_b79d0bf01779fdf9cfb6b092af3"`);
        await queryRunner.query(`ALTER TABLE "enrollments" DROP CONSTRAINT "FK_307813fe255896d6ebf3e6cd55c"`);
        await queryRunner.query(`ALTER TABLE "lessons" DROP CONSTRAINT "FK_3c4e299cf8ed04093935e2e22fe"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "FK_41aac9c49f2f9ea9896a2660b87"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "FK_04cf09343b3011a17331daedc23"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "FK_fea901986f96ffe49a6714cc922"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "FK_802239bcb6f913e1b959ee587ba"`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_a2cecd1a3531c0b041e29ba46e1"`);
        await queryRunner.query(`DROP TABLE "user_profiles"`);
        await queryRunner.query(`DROP TABLE "payments"`);
        await queryRunner.query(`DROP TABLE "payment_status"`);
        await queryRunner.query(`DROP TABLE "payment_methods"`);
        await queryRunner.query(`DROP TABLE "feedback"`);
        await queryRunner.query(`DROP TABLE "lesson_progress"`);
        await queryRunner.query(`DROP TABLE "enrollments"`);
        await queryRunner.query(`DROP TABLE "enrollment_status"`);
        await queryRunner.query(`DROP TABLE "lessons"`);
        await queryRunner.query(`DROP TABLE "bookings"`);
        await queryRunner.query(`DROP TABLE "courses"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TABLE "roles"`);
        await queryRunner.query(`DROP TABLE "booking_status"`);
    }

}
