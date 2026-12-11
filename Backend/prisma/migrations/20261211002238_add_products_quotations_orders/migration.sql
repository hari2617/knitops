-- CreateTable
CREATE TABLE "queries" (
    "id" UUID NOT NULL,
    "query_code" TEXT NOT NULL,
    "customer_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "fabric_composition" TEXT,
    "gsm" INTEGER,
    "sizes" TEXT[],
    "colors" TEXT[],
    "customization" TEXT,
    "proposed_delivery_date" TIMESTAMP(3) NOT NULL,
    "additional_requirements" TEXT,
    "reference_files" TEXT[],
    "status" "QueryStatus" NOT NULL DEFAULT 'QUERY_SENT',
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "queries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "queries_query_code_key" ON "queries"("query_code");

-- CreateIndex
CREATE INDEX "queries_customer_id_idx" ON "queries"("customer_id");

-- CreateIndex
CREATE INDEX "queries_product_id_idx" ON "queries"("product_id");

-- CreateIndex
CREATE INDEX "queries_status_idx" ON "queries"("status");

-- AddForeignKey
ALTER TABLE "queries" ADD CONSTRAINT "queries_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "queries" ADD CONSTRAINT "queries_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
