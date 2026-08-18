/*
  Warnings:

  - You are about to drop the column `fileName` on the `DesignCalculation` table. All the data in the column will be lost.
  - You are about to drop the column `filePath` on the `DesignCalculation` table. All the data in the column will be lost.
  - You are about to drop the column `fileName` on the `MaterialSubmittal` table. All the data in the column will be lost.
  - You are about to drop the column `filePath` on the `MaterialSubmittal` table. All the data in the column will be lost.
  - You are about to drop the column `fileName` on the `MethodStatement` table. All the data in the column will be lost.
  - You are about to drop the column `filePath` on the `MethodStatement` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "FileUploadPurpose" AS ENUM ('SUBMITTED', 'APPROVED_RETURNED', 'REVISED', 'REFERENCE', 'OTHER');

-- AlterTable
ALTER TABLE "DesignCalculation" DROP COLUMN "fileName",
DROP COLUMN "filePath";

-- AlterTable
ALTER TABLE "MaterialSubmittal" DROP COLUMN "fileName",
DROP COLUMN "filePath";

-- AlterTable
ALTER TABLE "MethodStatement" DROP COLUMN "fileName",
DROP COLUMN "filePath";

-- AlterTable
ALTER TABLE "RevisionFile" ADD COLUMN     "purpose" "FileUploadPurpose" NOT NULL DEFAULT 'SUBMITTED';

-- CreateTable
CREATE TABLE "DocumentFile" (
    "id" TEXT NOT NULL,
    "purpose" "FileUploadPurpose" NOT NULL DEFAULT 'SUBMITTED',
    "fileName" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "uploadedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "rfiId" TEXT,
    "methodStatementId" TEXT,
    "designCalculationId" TEXT,
    "materialSubmittalId" TEXT,
    "materialInspectionRequestId" TEXT,
    "workInspectionRequestId" TEXT,
    "supplierId" TEXT,
    "quotationId" TEXT,
    "purchaseOrderId" TEXT,

    CONSTRAINT "DocumentFile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DocumentFile_rfiId_idx" ON "DocumentFile"("rfiId");

-- CreateIndex
CREATE INDEX "DocumentFile_methodStatementId_idx" ON "DocumentFile"("methodStatementId");

-- CreateIndex
CREATE INDEX "DocumentFile_designCalculationId_idx" ON "DocumentFile"("designCalculationId");

-- CreateIndex
CREATE INDEX "DocumentFile_materialSubmittalId_idx" ON "DocumentFile"("materialSubmittalId");

-- CreateIndex
CREATE INDEX "DocumentFile_materialInspectionRequestId_idx" ON "DocumentFile"("materialInspectionRequestId");

-- CreateIndex
CREATE INDEX "DocumentFile_workInspectionRequestId_idx" ON "DocumentFile"("workInspectionRequestId");

-- CreateIndex
CREATE INDEX "DocumentFile_supplierId_idx" ON "DocumentFile"("supplierId");

-- CreateIndex
CREATE INDEX "DocumentFile_quotationId_idx" ON "DocumentFile"("quotationId");

-- CreateIndex
CREATE INDEX "DocumentFile_purchaseOrderId_idx" ON "DocumentFile"("purchaseOrderId");

-- AddForeignKey
ALTER TABLE "DocumentFile" ADD CONSTRAINT "DocumentFile_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentFile" ADD CONSTRAINT "DocumentFile_rfiId_fkey" FOREIGN KEY ("rfiId") REFERENCES "RFI"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentFile" ADD CONSTRAINT "DocumentFile_methodStatementId_fkey" FOREIGN KEY ("methodStatementId") REFERENCES "MethodStatement"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentFile" ADD CONSTRAINT "DocumentFile_designCalculationId_fkey" FOREIGN KEY ("designCalculationId") REFERENCES "DesignCalculation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentFile" ADD CONSTRAINT "DocumentFile_materialSubmittalId_fkey" FOREIGN KEY ("materialSubmittalId") REFERENCES "MaterialSubmittal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentFile" ADD CONSTRAINT "DocumentFile_materialInspectionRequestId_fkey" FOREIGN KEY ("materialInspectionRequestId") REFERENCES "MaterialInspectionRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentFile" ADD CONSTRAINT "DocumentFile_workInspectionRequestId_fkey" FOREIGN KEY ("workInspectionRequestId") REFERENCES "WorkInspectionRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentFile" ADD CONSTRAINT "DocumentFile_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentFile" ADD CONSTRAINT "DocumentFile_quotationId_fkey" FOREIGN KEY ("quotationId") REFERENCES "Quotation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentFile" ADD CONSTRAINT "DocumentFile_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "PurchaseOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
