-- Modify "businesses" table
ALTER TABLE "businesses" DROP CONSTRAINT "fk_businesses_user", ALTER COLUMN "is_active" SET DEFAULT true, ADD CONSTRAINT "fk_users_businesses" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON UPDATE NO ACTION ON DELETE NO ACTION;
-- Create index "idx_businesses_user_name" to table: "businesses"
CREATE UNIQUE INDEX "idx_businesses_user_name" ON "businesses" ("user_id", "name") WHERE (deleted_at IS NULL);
-- Create "orders" table
CREATE TABLE "orders" (
  "id" bigserial NOT NULL,
  "business_id" bigint NOT NULL,
  "total" numeric(15,2) NOT NULL,
  "status" character varying(20) NOT NULL DEFAULT 'completed',
  "created_at" timestamptz NULL,
  "updated_at" timestamptz NULL,
  "deleted_at" timestamp NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "fk_orders_business" FOREIGN KEY ("business_id") REFERENCES "businesses" ("id") ON UPDATE NO ACTION ON DELETE NO ACTION
);
-- Create index "idx_orders_business_id" to table: "orders"
CREATE INDEX "idx_orders_business_id" ON "orders" ("business_id");
-- Create index "idx_orders_deleted_at" to table: "orders"
CREATE INDEX "idx_orders_deleted_at" ON "orders" ("deleted_at");
-- Create index "idx_orders_status" to table: "orders"
CREATE INDEX "idx_orders_status" ON "orders" ("status");
-- Create "order_items" table
CREATE TABLE "order_items" (
  "id" bigserial NOT NULL,
  "order_id" bigint NOT NULL,
  "product_variant_id" bigint NOT NULL,
  "product_name" character varying(255) NOT NULL,
  "variant_name" character varying(255) NOT NULL,
  "price" numeric(15,2) NOT NULL,
  "qty" bigint NOT NULL,
  "created_at" timestamptz NULL,
  "updated_at" timestamptz NULL,
  "deleted_at" timestamp NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "fk_order_items_product_variant" FOREIGN KEY ("product_variant_id") REFERENCES "product_variants" ("id") ON UPDATE NO ACTION ON DELETE NO ACTION,
  CONSTRAINT "fk_orders_items" FOREIGN KEY ("order_id") REFERENCES "orders" ("id") ON UPDATE NO ACTION ON DELETE NO ACTION
);
-- Create index "idx_order_items_deleted_at" to table: "order_items"
CREATE INDEX "idx_order_items_deleted_at" ON "order_items" ("deleted_at");
-- Create index "idx_order_items_order_id" to table: "order_items"
CREATE INDEX "idx_order_items_order_id" ON "order_items" ("order_id");
-- Create index "idx_order_items_product_variant_id" to table: "order_items"
CREATE INDEX "idx_order_items_product_variant_id" ON "order_items" ("product_variant_id");
-- Modify "stocks" table
ALTER TABLE "stocks" DROP CONSTRAINT "fk_stocks_product_variant", ADD CONSTRAINT "fk_product_variants_stock" FOREIGN KEY ("product_variant_id") REFERENCES "product_variants" ("id") ON UPDATE NO ACTION ON DELETE NO ACTION;
