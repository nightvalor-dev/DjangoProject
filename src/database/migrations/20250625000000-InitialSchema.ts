import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema20250625000000 implements MigrationInterface {
  name = 'InitialSchema20250625000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "public"."users_role_enum"
      AS ENUM ('user', 'dba', 'admin', 'super_admin')
    `);

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id"                   uuid                         NOT NULL DEFAULT gen_random_uuid(),
        "email"                character varying(100)       NOT NULL,
        "username"             character varying(30)        NOT NULL,
        "firstName"            character varying(15)        NOT NULL,
        "lastName"             character varying(15)        NOT NULL,
        "isActive"             boolean                      NOT NULL DEFAULT true,
        "password"             character varying            NOT NULL,
        "role"                 "public"."users_role_enum"   NOT NULL DEFAULT 'user',
        "resetPasswordToken"   character varying,
        "resetPasswordExpiry"  TIMESTAMP WITH TIME ZONE,
        "refreshToken"         text,
        "createdAt"            TIMESTAMP                    NOT NULL DEFAULT now(),
        "updatedAt"            TIMESTAMP                    NOT NULL DEFAULT now(),
        CONSTRAINT "PK_users" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX "IDX_users_email"              ON "users" ("email")`);
    await queryRunner.query(`CREATE UNIQUE INDEX "IDX_users_username"           ON "users" ("username")`);
    await queryRunner.query(`CREATE        INDEX "IDX_users_resetPasswordToken" ON "users" ("resetPasswordToken")`);

    await queryRunner.query(`
      CREATE TABLE "categories" (
        "id"          uuid                   NOT NULL DEFAULT gen_random_uuid(),
        "name"        character varying(100) NOT NULL,
        "description" text,
        "createdAt"   TIMESTAMP              NOT NULL DEFAULT now(),
        "updatedAt"   TIMESTAMP              NOT NULL DEFAULT now(),
        CONSTRAINT "PK_categories" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX "IDX_categories_name" ON "categories" ("name")`);

    await queryRunner.query(`
      CREATE TABLE "tags" (
        "id"        uuid                  NOT NULL DEFAULT gen_random_uuid(),
        "name"      character varying(50) NOT NULL,
        "createdAt" TIMESTAMP             NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP             NOT NULL DEFAULT now(),
        CONSTRAINT "PK_tags" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX "IDX_tags_name" ON "tags" ("name")`);

    await queryRunner.query(`
      CREATE TABLE "blogs" (
        "id"          uuid                   NOT NULL DEFAULT gen_random_uuid(),
        "title"       character varying(200) NOT NULL,
        "content"     text                   NOT NULL,
        "authorId"    uuid                   NOT NULL,
        "categoryId"  uuid,
        "isPublished" boolean                NOT NULL DEFAULT false,
        "createdAt"   TIMESTAMP              NOT NULL DEFAULT now(),
        "updatedAt"   TIMESTAMP              NOT NULL DEFAULT now(),
        CONSTRAINT "PK_blogs" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_blogs_isPublished" ON "blogs" ("isPublished")`);

    await queryRunner.query(`
      CREATE TABLE "blog_tags" (
        "blogId" uuid NOT NULL,
        "tagId"  uuid NOT NULL,
        CONSTRAINT "PK_blog_tags" PRIMARY KEY ("blogId", "tagId")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "comments" (
        "id"        uuid      NOT NULL DEFAULT gen_random_uuid(),
        "content"   text      NOT NULL,
        "blogId"    uuid      NOT NULL,
        "authorId"  uuid      NOT NULL,
        "parentId"  uuid,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_comments" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "likes" (
        "id"        uuid      NOT NULL DEFAULT gen_random_uuid(),
        "blogId"    uuid      NOT NULL,
        "userId"    uuid      NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_likes_blogId_userId" UNIQUE ("blogId", "userId"),
        CONSTRAINT "PK_likes" PRIMARY KEY ("id")
      )
    `);

    // ── Foreign keys ────────────────────────────────────────────────────────────

    await queryRunner.query(`
      ALTER TABLE "blogs"
      ADD CONSTRAINT "FK_blogs_author"
      FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "blogs"
      ADD CONSTRAINT "FK_blogs_category"
      FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "blog_tags"
      ADD CONSTRAINT "FK_blog_tags_blog"
      FOREIGN KEY ("blogId") REFERENCES "blogs"("id") ON DELETE CASCADE ON UPDATE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "blog_tags"
      ADD CONSTRAINT "FK_blog_tags_tag"
      FOREIGN KEY ("tagId") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "comments"
      ADD CONSTRAINT "FK_comments_blog"
      FOREIGN KEY ("blogId") REFERENCES "blogs"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "comments"
      ADD CONSTRAINT "FK_comments_author"
      FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "comments"
      ADD CONSTRAINT "FK_comments_parent"
      FOREIGN KEY ("parentId") REFERENCES "comments"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "likes"
      ADD CONSTRAINT "FK_likes_blog"
      FOREIGN KEY ("blogId") REFERENCES "blogs"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "likes"
      ADD CONSTRAINT "FK_likes_user"
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "likes"     DROP CONSTRAINT "FK_likes_user"`);
    await queryRunner.query(`ALTER TABLE "likes"     DROP CONSTRAINT "FK_likes_blog"`);
    await queryRunner.query(`ALTER TABLE "comments"  DROP CONSTRAINT "FK_comments_parent"`);
    await queryRunner.query(`ALTER TABLE "comments"  DROP CONSTRAINT "FK_comments_author"`);
    await queryRunner.query(`ALTER TABLE "comments"  DROP CONSTRAINT "FK_comments_blog"`);
    await queryRunner.query(`ALTER TABLE "blog_tags" DROP CONSTRAINT "FK_blog_tags_tag"`);
    await queryRunner.query(`ALTER TABLE "blog_tags" DROP CONSTRAINT "FK_blog_tags_blog"`);
    await queryRunner.query(`ALTER TABLE "blogs"     DROP CONSTRAINT "FK_blogs_category"`);
    await queryRunner.query(`ALTER TABLE "blogs"     DROP CONSTRAINT "FK_blogs_author"`);

    await queryRunner.query(`DROP TABLE "likes"`);
    await queryRunner.query(`DROP TABLE "comments"`);
    await queryRunner.query(`DROP TABLE "blog_tags"`);
    await queryRunner.query(`DROP TABLE "blogs"`);
    await queryRunner.query(`DROP TABLE "tags"`);
    await queryRunner.query(`DROP TABLE "categories"`);
    await queryRunner.query(`DROP INDEX "IDX_users_resetPasswordToken"`);
    await queryRunner.query(`DROP INDEX "IDX_users_username"`);
    await queryRunner.query(`DROP INDEX "IDX_users_email"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
  }
}
