-- AlterTable
ALTER TABLE "ContractDocument" ADD COLUMN     "parentDocumentId" TEXT;

-- AddForeignKey
ALTER TABLE "ContractDocument" ADD CONSTRAINT "ContractDocument_parentDocumentId_fkey" FOREIGN KEY ("parentDocumentId") REFERENCES "ContractDocument"("id") ON DELETE SET NULL ON UPDATE CASCADE;
