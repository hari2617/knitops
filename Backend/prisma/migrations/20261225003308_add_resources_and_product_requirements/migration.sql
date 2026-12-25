-- CreateEnum
CREATE TYPE "ResourceCategory" AS ENUM ('RAW_MATERIAL', 'MACHINE', 'WORKFORCE');

-- CreateTable
CREATE TABLE "resources" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "category" "ResourceCategory" NOT NULL,
    "unit" TEXT NOT NULL,
    "currentStock" DECIMAL(12,3),
    "reservedStock" DECIMAL(12,3) DEFAULT 0,
    "minimumStock" DECIMAL(12,3) DEFAULT 0,
    "dailyCapacity" DECIMAL(12,3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "resources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_resource_requirements" (
    "id" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "resourceId" UUID NOT NULL,
    "quantityPerUnit" DECIMAL(12,4) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_resource_requirements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "resources_category_idx" ON "resources"("category");

-- CreateIndex
CREATE INDEX "product_resource_requirements_resourceId_idx" ON "product_resource_requirements"("resourceId");

-- CreateIndex
CREATE UNIQUE INDEX "product_resource_requirements_productId_resourceId_key" ON "product_resource_requirements"("productId", "resourceId");

-- AddForeignKey
ALTER TABLE "product_resource_requirements" ADD CONSTRAINT "product_resource_requirements_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_resource_requirements" ADD CONSTRAINT "product_resource_requirements_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "resources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
