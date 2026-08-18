-- Procurement overhaul: supplier vendor-database fields + document
-- typing, and a real multi-line-item Quotation model.

-- ---- New enums ----

CREATE TYPE "SupplierType" AS ENUM ('CONTRACTOR', 'SUPPLIER');

CREATE TYPE "SupplierDocumentType" AS ENUM ('COMMERCIAL_REGISTRATION', 'VAT_CERTIFICATE', 'NATIONAL_ADDRESS', 'IBAN_CERTIFICATE', 'OTHER');

-- ---- Supplier: classification + vendor-database fields ----

ALTER TABLE "Supplier" ADD COLUMN "supplierType" "SupplierType";
ALTER TABLE "Supplier" ADD COLUMN "specialization" TEXT;
ALTER TABLE "Supplier" ADD COLUMN "commercialRegistrationNumber" TEXT;
ALTER TABLE "Supplier" ADD COLUMN "vatNumber" TEXT;
ALTER TABLE "Supplier" ADD COLUMN "nationalAddress" TEXT;
ALTER TABLE "Supplier" ADD COLUMN "iban" TEXT;

-- ---- DocumentFile: supplier document categorization ----

ALTER TABLE "DocumentFile" ADD COLUMN "supplierDocumentType" "SupplierDocumentType";

-- ---- Quotation: rfqId becomes optional, add projectId / quotationNumber / quotationDate ----

ALTER TABLE "Quotation" ALTER COLUMN "rfqId" DROP NOT NULL;
ALTER TABLE "Quotation" ADD COLUMN "projectId" TEXT;
ALTER TABLE "Quotation" ADD COLUMN "quotationNumber" TEXT;
ALTER TABLE "Quotation" ADD COLUMN "quotationDate" TIMESTAMP(3);

-- Backfill projectId for every existing quotation from its RFQ's
-- procurement request (every existing row has an rfqId today).
UPDATE "Quotation" q
SET "projectId" = pr."projectId"
FROM "RFQ" r
JOIN "ProcurementRequest" pr ON pr."id" = r."procurementRequestId"
WHERE q."rfqId" = r."id";

ALTER TABLE "Quotation" ALTER COLUMN "projectId" SET NOT NULL;

ALTER TABLE "Quotation" ADD CONSTRAINT "Quotation_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE INDEX "Quotation_projectId_idx" ON "Quotation"("projectId");

-- ---- QuotationLineItem: the actual multi-material breakdown ----

CREATE TABLE "QuotationLineItem" (
    "id" TEXT NOT NULL,
    "quotationId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "unit" TEXT,
    "quantity" DOUBLE PRECISION,
    "unitPrice" DOUBLE PRECISION,
    "totalPrice" DOUBLE PRECISION,
    "category" "DocumentCategory",
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuotationLineItem_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "QuotationLineItem" ADD CONSTRAINT "QuotationLineItem_quotationId_fkey" FOREIGN KEY ("quotationId") REFERENCES "Quotation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE INDEX "QuotationLineItem_quotationId_idx" ON "QuotationLineItem"("quotationId");
