-- Create "users" table
CREATE TABLE "users" (
  "id" bigserial NOT NULL,
  "name" character varying(255) NULL,
  "email" character varying(255) NULL,
  "phone" character varying(50) NULL,
  "password_hash" character varying(255) NULL,
  "is_active" boolean NULL,
  "created_at" timestamptz NULL,
  "updated_at" timestamptz NULL,
  PRIMARY KEY ("id")
);
-- Create index "idx_users_email" to table: "users"
CREATE UNIQUE INDEX "idx_users_email" ON "users" ("email");
-- Create index "idx_users_phone" to table: "users"
CREATE UNIQUE INDEX "idx_users_phone" ON "users" ("phone");
