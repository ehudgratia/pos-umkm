-- Modify "users" table
ALTER TABLE "users" ADD COLUMN "deleted_at" timestamp NULL;
-- Create index "idx_users_deleted_at" to table: "users"
CREATE INDEX "idx_users_deleted_at" ON "users" ("deleted_at");
-- Create "businesses" table
CREATE TABLE "businesses" (
  "id" bigserial NOT NULL,
  "user_id" bigint NOT NULL,
  "name" character varying(255) NOT NULL,
  "description" text NULL,
  "image_url" text NULL,
  "is_active" boolean NULL,
  "created_at" timestamptz NULL,
  "updated_at" timestamptz NULL,
  "deleted_at" timestamp NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "fk_businesses_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON UPDATE NO ACTION ON DELETE NO ACTION
);
-- Create index "idx_businesses_deleted_at" to table: "businesses"
CREATE INDEX "idx_businesses_deleted_at" ON "businesses" ("deleted_at");
-- Create "categories" table
CREATE TABLE "categories" (
  "id" bigserial NOT NULL,
  "business_id" bigint NOT NULL,
  "name" character varying(255) NULL,
  "created_at" timestamptz NULL,
  "updated_at" timestamptz NULL,
  "deleted_at" timestamp NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "fk_categories_business" FOREIGN KEY ("business_id") REFERENCES "businesses" ("id") ON UPDATE NO ACTION ON DELETE NO ACTION
);
-- Create index "idx_categories_deleted_at" to table: "categories"
CREATE INDEX "idx_categories_deleted_at" ON "categories" ("deleted_at");
-- Create "products" table
CREATE TABLE "products" (
  "id" bigserial NOT NULL,
  "business_id" bigint NOT NULL,
  "category_id" bigint NULL,
  "name" character varying(255) NULL,
  "description" text NULL,
  "image_url" text NULL,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamptz NULL,
  "updated_at" timestamptz NULL,
  "deleted_at" timestamp NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "fk_products_category" FOREIGN KEY ("category_id") REFERENCES "categories" ("id") ON UPDATE NO ACTION ON DELETE NO ACTION
);
-- Create index "idx_products_deleted_at" to table: "products"
CREATE INDEX "idx_products_deleted_at" ON "products" ("deleted_at");
-- Create "product_variants" table
CREATE TABLE "product_variants" (
  "id" bigserial NOT NULL,
  "product_id" bigint NOT NULL,
  "name" character varying(255) NOT NULL,
  "price" numeric(15,2) NOT NULL,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamptz NULL,
  "updated_at" timestamptz NULL,
  "deleted_at" timestamptz NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "fk_products_variants" FOREIGN KEY ("product_id") REFERENCES "products" ("id") ON UPDATE NO ACTION ON DELETE NO ACTION
);
-- Create index "idx_product_variants_deleted_at" to table: "product_variants"
CREATE INDEX "idx_product_variants_deleted_at" ON "product_variants" ("deleted_at");
-- Create index "idx_product_variants_product_id" to table: "product_variants"
CREATE INDEX "idx_product_variants_product_id" ON "product_variants" ("product_id");
-- Create "stocks" table
CREATE TABLE "stocks" (
  "id" bigserial NOT NULL,
  "product_variant_id" bigint NOT NULL,
  "qty" bigint NULL,
  "created_at" timestamptz NULL,
  "updated_at" timestamptz NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "fk_stocks_product_variant" FOREIGN KEY ("product_variant_id") REFERENCES "product_variants" ("id") ON UPDATE NO ACTION ON DELETE NO ACTION
);
-- Create index "idx_stocks_product_variant_id" to table: "stocks"
CREATE UNIQUE INDEX "idx_stocks_product_variant_id" ON "stocks" ("product_variant_id");
