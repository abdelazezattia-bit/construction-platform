-- Adds a second, finer location level (e.g. "Valve Chamber" within
-- "Lifting Station 26") alongside the existing general location.
ALTER TABLE "BoqItem" ADD COLUMN "subLocation" TEXT NOT NULL DEFAULT '';

-- DropIndex
DROP INDEX "BoqItem_projectId_itemNumber_location_key";

-- CreateIndex
CREATE UNIQUE INDEX "BoqItem_projectId_itemNumber_location_subLocation_key" ON "BoqItem"("projectId", "itemNumber", "location", "subLocation");
