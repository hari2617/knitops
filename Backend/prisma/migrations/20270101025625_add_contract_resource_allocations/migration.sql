-- CreateTable
CREATE TABLE "contract_resource_allocations" (
    "id" UUID NOT NULL,
    "contract_id" UUID NOT NULL,
    "resource_id" UUID NOT NULL,
    "quantity_deducted" DECIMAL(12,3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contract_resource_allocations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "contract_resource_allocations_resource_id_idx" ON "contract_resource_allocations"("resource_id");

-- CreateIndex
CREATE UNIQUE INDEX "contract_resource_allocations_contract_id_resource_id_key" ON "contract_resource_allocations"("contract_id", "resource_id");

-- AddForeignKey
ALTER TABLE "contract_resource_allocations" ADD CONSTRAINT "contract_resource_allocations_contract_id_fkey" FOREIGN KEY ("contract_id") REFERENCES "contracts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contract_resource_allocations" ADD CONSTRAINT "contract_resource_allocations_resource_id_fkey" FOREIGN KEY ("resource_id") REFERENCES "resources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
