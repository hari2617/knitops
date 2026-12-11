-- CreateTable
CREATE TABLE "quotations" (
    "id" UUID NOT NULL,
    "query_id" UUID NOT NULL,
    "quoted_unit_price" DECIMAL(12,2) NOT NULL,
    "total_quoted_price" DECIMAL(14,2) NOT NULL,
    "expected_delivery_date" TIMESTAMP(3) NOT NULL,
    "company_remarks" TEXT,
    "responded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "quotations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "quotations_query_id_key" ON "quotations"("query_id");

-- AddForeignKey
ALTER TABLE "quotations" ADD CONSTRAINT "quotations_query_id_fkey" FOREIGN KEY ("query_id") REFERENCES "queries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
