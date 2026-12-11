-- CreateEnum
CREATE TYPE "QueryStatus" AS ENUM ('QUERY_SENT', 'UNDER_REVIEW', 'QUOTATION_RECEIVED', 'QUOTATION_ACCEPTED', 'QUOTATION_REJECTED');

-- CreateEnum
CREATE TYPE "ProductCategory" AS ENUM ('T_SHIRT', 'POLO', 'HOODIE', 'SWEATSHIRT', 'OTHER');

-- CreateTable
CREATE TABLE "products" (
    "id" UUID NOT NULL,
    "product_name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "price" DECIMAL(12,2) NOT NULL,
    "image_url" TEXT,
    "category" "ProductCategory" NOT NULL,
    "fabric" TEXT NOT NULL,
    "gsm" INTEGER NOT NULL,
    "moq" INTEGER NOT NULL,
    "sizes" TEXT[],
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "products_category_idx" ON "products"("category");

-- CreateIndex
CREATE INDEX "products_is_active_idx" ON "products"("is_active");
