-- RFQ line items: lets an RFQ carry a full, Excel-imported list of
-- requested materials so a professional multi-item PDF can be
-- generated for it.

CREATE TABLE "RfqLineItem" (
    "id" TEXT NOT NULL,
    "rfqId" TEXT NOT NULL,
    "itemNumber" TEXT,
    "description" TEXT NOT NULL,
    "unit" TEXT,
    "quantity" DOUBLE PRECISION,
    "notes" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RfqLineItem_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "RfqLineItem" ADD CONSTRAINT "RfqLineItem_rfqId_fkey" FOREIGN KEY ("rfqId") REFERENCES "RFQ"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE INDEX "RfqLineItem_rfqId_idx" ON "RfqLineItem"("rfqId");
