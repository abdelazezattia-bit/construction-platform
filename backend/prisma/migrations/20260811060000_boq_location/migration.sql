-- AlterTable
ALTER TABLE "BoqItem" ADD COLUMN "location" TEXT NOT NULL DEFAULT '';

-- DropIndex
DROP INDEX "BoqItem_projectId_itemNumber_key";

-- CreateIndex
CREATE UNIQUE INDEX "BoqItem_projectId_itemNumber_location_key" ON "BoqItem"("projectId", "itemNumber", "location");
