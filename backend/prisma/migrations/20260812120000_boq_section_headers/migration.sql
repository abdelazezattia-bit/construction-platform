-- Section/discipline divider rows from imported BOQ sheets, and a
-- position marker so they sort in their original place in the file.
ALTER TABLE "BoqItem" ADD COLUMN "isSectionHeader" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "BoqItem" ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0;
