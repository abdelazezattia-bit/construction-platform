/*
  Warnings:

  - The values [DRAWING,BOQ,SPECIFICATION] on the enum `ContractDocumentType` will be removed. If these variants are still used in the database, this will fail.
  - The values [PLUMBING,HVAC] on the enum `Discipline` will be removed. If these variants are still used in the database, this will fail.
  - The values [DRAWINGS,REPORTS,BOQ,SPECIFICATIONS,TECHNICAL_SUBMITTALS,MATERIALS,OTHER] on the enum `DocumentCategory` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the `ActivityLog` table. If the table is not empty, all the data it contains will be lost.
  - Made the column `fileName` on table `ContractDocument` required. This step will fail if there are existing NULL values in that column.
  - Made the column `filePath` on table `ContractDocument` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "TaskStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'BLOCKED', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "TaskPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');

-- CreateEnum
CREATE TYPE "TaskDepartment" AS ENUM ('SITE', 'TECHNICAL_OFFICE', 'PROCUREMENT', 'CONTRACTS', 'COST_CONTROL', 'PLANNING', 'ESTIMATION', 'QA_QC', 'HSE', 'FINANCE', 'HR', 'IT', 'GENERAL');

-- AlterEnum
BEGIN;
CREATE TYPE "ContractDocumentType_new" AS ENUM ('CONTRACT', 'SHOP_DRAWING', 'MATERIAL_SUBMITTAL', 'METHOD_STATEMENT', 'RFI', 'REPORT', 'OTHER');
ALTER TABLE "ContractDocument" ALTER COLUMN "type" TYPE "ContractDocumentType_new" USING ("type"::text::"ContractDocumentType_new");
ALTER TYPE "ContractDocumentType" RENAME TO "ContractDocumentType_old";
ALTER TYPE "ContractDocumentType_new" RENAME TO "ContractDocumentType";
DROP TYPE "public"."ContractDocumentType_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "Discipline_new" AS ENUM ('ELECTRICAL', 'MECHANICAL', 'CIVIL', 'ARCHITECTURAL', 'STRUCTURAL', 'GENERAL');
ALTER TABLE "ContractDocument" ALTER COLUMN "discipline" TYPE "Discipline_new" USING ("discipline"::text::"Discipline_new");
ALTER TYPE "Discipline" RENAME TO "Discipline_old";
ALTER TYPE "Discipline_new" RENAME TO "Discipline";
DROP TYPE "public"."Discipline_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "DocumentCategory_new" AS ENUM ('ELECTRICAL', 'MECHANICAL', 'CIVIL', 'ARCHITECTURAL', 'STRUCTURAL', 'PROCUREMENT', 'CONTRACTS', 'GENERAL');
ALTER TABLE "ContractDocument" ALTER COLUMN "category" TYPE "DocumentCategory_new" USING ("category"::text::"DocumentCategory_new");
ALTER TYPE "DocumentCategory" RENAME TO "DocumentCategory_old";
ALTER TYPE "DocumentCategory_new" RENAME TO "DocumentCategory";
DROP TYPE "public"."DocumentCategory_old";
COMMIT;

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ProjectRole" ADD VALUE 'COST_CONTROL';
ALTER TYPE "ProjectRole" ADD VALUE 'CONTRACTS';

-- DropForeignKey
ALTER TABLE "ActivityLog" DROP CONSTRAINT "ActivityLog_projectId_fkey";

-- DropForeignKey
ALTER TABLE "ActivityLog" DROP CONSTRAINT "ActivityLog_userId_fkey";

-- AlterTable
ALTER TABLE "ContractDocument" ALTER COLUMN "fileName" SET NOT NULL,
ALTER COLUMN "filePath" SET NOT NULL;

-- DropTable
DROP TABLE "ActivityLog";

-- DropEnum
DROP TYPE "ActivityType";

-- CreateTable
CREATE TABLE "Task" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "status" "TaskStatus" NOT NULL DEFAULT 'OPEN',
    "priority" "TaskPriority" NOT NULL DEFAULT 'MEDIUM',
    "department" "TaskDepartment" NOT NULL DEFAULT 'GENERAL',
    "startDate" TIMESTAMP(3),
    "dueDate" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "projectId" TEXT NOT NULL,
    "assignedToId" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Task_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Task_projectId_idx" ON "Task"("projectId");

-- CreateIndex
CREATE INDEX "Task_assignedToId_idx" ON "Task"("assignedToId");

-- CreateIndex
CREATE INDEX "Task_status_idx" ON "Task"("status");

-- CreateIndex
CREATE INDEX "Task_department_idx" ON "Task"("department");

-- CreateIndex
CREATE INDEX "Task_priority_idx" ON "Task"("priority");

-- CreateIndex
CREATE INDEX "ContractDocument_projectId_idx" ON "ContractDocument"("projectId");

-- CreateIndex
CREATE INDEX "ContractDocument_parentDocumentId_idx" ON "ContractDocument"("parentDocumentId");

-- CreateIndex
CREATE INDEX "ContractDocument_version_idx" ON "ContractDocument"("version");

-- CreateIndex
CREATE INDEX "ProjectMember_projectId_idx" ON "ProjectMember"("projectId");

-- CreateIndex
CREATE INDEX "ProjectMember_userId_idx" ON "ProjectMember"("userId");

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
