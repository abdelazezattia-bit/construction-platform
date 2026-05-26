-- CreateEnum
CREATE TYPE "DocumentCategory" AS ENUM ('CONTRACTS', 'DRAWINGS', 'REPORTS', 'BOQ', 'SPECIFICATIONS', 'TECHNICAL_SUBMITTALS', 'MATERIALS', 'OTHER');

-- CreateEnum
CREATE TYPE "Discipline" AS ENUM ('CIVIL', 'ARCHITECTURAL', 'ELECTRICAL', 'MECHANICAL', 'PLUMBING', 'HVAC', 'STRUCTURAL', 'GENERAL');

-- AlterTable
ALTER TABLE "ContractDocument" ADD COLUMN     "category" "DocumentCategory",
ADD COLUMN     "discipline" "Discipline",
ADD COLUMN     "documentNumber" TEXT,
ADD COLUMN     "revisionLabel" TEXT,
ADD COLUMN     "tags" TEXT[];
