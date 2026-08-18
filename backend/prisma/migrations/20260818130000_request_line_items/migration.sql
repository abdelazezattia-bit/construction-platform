-- The Excel-imported item list and PDF now belong to the base
-- procurement request itself (available before any RFQ/supplier
-- is chosen), not to an individual RFQ. RfqLineItem never carried
-- real data (only test rows, already removed), so this drops it
-- outright rather than migrating rows.

DROP TABLE "RfqLineItem";

CREATE TABLE "ProcurementRequestLineItem" (
    "id" TEXT NOT NULL,
    "procurementRequestId" TEXT NOT NULL,
    "itemNumber" TEXT,
    "description" TEXT NOT NULL,
    "unit" TEXT,
    "quantity" DOUBLE PRECISION,
    "notes" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProcurementRequestLineItem_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "ProcurementRequestLineItem" ADD CONSTRAINT "ProcurementRequestLineItem_procurementRequestId_fkey" FOREIGN KEY ("procurementRequestId") REFERENCES "ProcurementRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE INDEX "ProcurementRequestLineItem_procurementRequestId_idx" ON "ProcurementRequestLineItem"("procurementRequestId");
