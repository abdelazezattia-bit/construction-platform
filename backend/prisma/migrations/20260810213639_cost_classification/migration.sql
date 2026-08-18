/*
  Warnings:

  - You are about to drop the column `category` on the `BudgetLine` table. All the data in the column will be lost.
  - Added the required column `costClassification` to the `BudgetLine` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "CostClassification" AS ENUM ('DIRECT', 'INDIRECT', 'HEAD_OFFICE');

-- CreateEnum
CREATE TYPE "IndirectCostCategory" AS ENUM ('SALARIES_WAGES', 'ACCOMMODATION', 'INSURANCE', 'VISA_SPONSORSHIP', 'SITE_PURCHASES', 'CATERING', 'FUEL_VEHICLES', 'OFFICE_RENT', 'UTILITIES', 'OTHER');

-- CreateEnum
CREATE TYPE "HeadOfficeCostCategory" AS ENUM ('HEAD_OFFICE_OVERHEAD', 'PENALTIES', 'RISK_CONTINGENCY', 'BANK_GUARANTEES', 'FINANCING_COSTS', 'OTHER');

-- AlterTable
ALTER TABLE "BudgetLine" DROP COLUMN "category",
ADD COLUMN     "boqItemCode" TEXT,
ADD COLUMN     "costClassification" "CostClassification" NOT NULL,
ADD COLUMN     "headOfficeCategory" "HeadOfficeCostCategory",
ADD COLUMN     "indirectCategory" "IndirectCostCategory";

-- DropEnum
DROP TYPE "BudgetLineCategory";

-- CreateIndex
CREATE INDEX "BudgetLine_costClassification_idx" ON "BudgetLine"("costClassification");
