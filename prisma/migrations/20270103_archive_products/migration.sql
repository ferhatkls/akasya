ALTER TABLE "Product"
  ALTER COLUMN "categoryId" DROP NOT NULL,
  ADD CONSTRAINT "Product_active_category_check" CHECK (NOT "active" OR "categoryId" IS NOT NULL);
