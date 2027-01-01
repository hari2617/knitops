-- AlterTable
ALTER TABLE "contracts" ADD COLUMN     "accepted_order_id" UUID;

-- AlterTable
ALTER TABLE "orders" ALTER COLUMN "status" SET DEFAULT 'DELIVERED';

-- CreateTable
CREATE TABLE "accepted_orders" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "order_code" TEXT NOT NULL,
    "product_id" UUID,
    "product_name" TEXT NOT NULL,
    "customer_name" TEXT NOT NULL,
    "total_quantity" INTEGER NOT NULL,
    "remaining_quantity" INTEGER NOT NULL,
    "expected_delivery_date" TIMESTAMP(3) NOT NULL,
    "accepted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "accepted_orders_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "accepted_orders_order_id_key" ON "accepted_orders"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "accepted_orders_order_code_key" ON "accepted_orders"("order_code");

-- CreateIndex
CREATE INDEX "accepted_orders_product_id_idx" ON "accepted_orders"("product_id");

-- CreateIndex
CREATE INDEX "accepted_orders_remaining_quantity_idx" ON "accepted_orders"("remaining_quantity");

-- CreateIndex
CREATE INDEX "contracts_accepted_order_id_idx" ON "contracts"("accepted_order_id");

-- AddForeignKey
ALTER TABLE "accepted_orders" ADD CONSTRAINT "accepted_orders_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "accepted_orders" ADD CONSTRAINT "accepted_orders_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_accepted_order_id_fkey" FOREIGN KEY ("accepted_order_id") REFERENCES "accepted_orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;
