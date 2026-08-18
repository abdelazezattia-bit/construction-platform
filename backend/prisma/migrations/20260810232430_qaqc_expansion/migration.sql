-- CreateEnum
CREATE TYPE "ItpStatus" AS ENUM ('DRAFT', 'ACTIVE', 'CLOSED');

-- CreateEnum
CREATE TYPE "NcrSeverity" AS ENUM ('MINOR', 'MAJOR', 'CRITICAL');

-- CreateEnum
CREATE TYPE "NcrStatus" AS ENUM ('OPEN', 'CORRECTIVE_ACTION_PROPOSED', 'CLOSED');

-- CreateEnum
CREATE TYPE "PunchItemPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateEnum
CREATE TYPE "PunchItemStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');

-- CreateEnum
CREATE TYPE "ChecklistStatus" AS ENUM ('DRAFT', 'IN_PROGRESS', 'COMPLETED');

-- AlterTable
ALTER TABLE "DocumentFile" ADD COLUMN     "inspectionTestPlanId" TEXT,
ADD COLUMN     "ncrId" TEXT,
ADD COLUMN     "punchListItemId" TEXT,
ADD COLUMN     "qualityChecklistId" TEXT;

-- CreateTable
CREATE TABLE "InspectionTestPlan" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "itpNumber" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "discipline" "Discipline",
    "status" "ItpStatus" NOT NULL DEFAULT 'DRAFT',
    "items" JSONB NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InspectionTestPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NonConformanceReport" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "ncrNumber" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "location" TEXT,
    "discipline" "Discipline",
    "severity" "NcrSeverity" NOT NULL DEFAULT 'MINOR',
    "status" "NcrStatus" NOT NULL DEFAULT 'OPEN',
    "correctiveAction" TEXT,
    "raisedById" TEXT NOT NULL,
    "assignedToId" TEXT,
    "targetCloseDate" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "closedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NonConformanceReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PunchListItem" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "itemNumber" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "location" TEXT,
    "priority" "PunchItemPriority" NOT NULL DEFAULT 'MEDIUM',
    "status" "PunchItemStatus" NOT NULL DEFAULT 'OPEN',
    "raisedById" TEXT NOT NULL,
    "assignedToId" TEXT,
    "dueDate" TIMESTAMP(3),
    "resolvedAt" TIMESTAMP(3),
    "closedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PunchListItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QualityChecklist" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "checklistNumber" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "discipline" "Discipline",
    "wirId" TEXT,
    "status" "ChecklistStatus" NOT NULL DEFAULT 'DRAFT',
    "items" JSONB NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QualityChecklist_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "InspectionTestPlan_projectId_idx" ON "InspectionTestPlan"("projectId");

-- CreateIndex
CREATE INDEX "InspectionTestPlan_status_idx" ON "InspectionTestPlan"("status");

-- CreateIndex
CREATE INDEX "NonConformanceReport_projectId_idx" ON "NonConformanceReport"("projectId");

-- CreateIndex
CREATE INDEX "NonConformanceReport_status_idx" ON "NonConformanceReport"("status");

-- CreateIndex
CREATE INDEX "PunchListItem_projectId_idx" ON "PunchListItem"("projectId");

-- CreateIndex
CREATE INDEX "PunchListItem_status_idx" ON "PunchListItem"("status");

-- CreateIndex
CREATE INDEX "QualityChecklist_projectId_idx" ON "QualityChecklist"("projectId");

-- CreateIndex
CREATE INDEX "QualityChecklist_status_idx" ON "QualityChecklist"("status");

-- CreateIndex
CREATE INDEX "DocumentFile_inspectionTestPlanId_idx" ON "DocumentFile"("inspectionTestPlanId");

-- CreateIndex
CREATE INDEX "DocumentFile_ncrId_idx" ON "DocumentFile"("ncrId");

-- CreateIndex
CREATE INDEX "DocumentFile_punchListItemId_idx" ON "DocumentFile"("punchListItemId");

-- CreateIndex
CREATE INDEX "DocumentFile_qualityChecklistId_idx" ON "DocumentFile"("qualityChecklistId");

-- AddForeignKey
ALTER TABLE "InspectionTestPlan" ADD CONSTRAINT "InspectionTestPlan_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InspectionTestPlan" ADD CONSTRAINT "InspectionTestPlan_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NonConformanceReport" ADD CONSTRAINT "NonConformanceReport_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NonConformanceReport" ADD CONSTRAINT "NonConformanceReport_raisedById_fkey" FOREIGN KEY ("raisedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NonConformanceReport" ADD CONSTRAINT "NonConformanceReport_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NonConformanceReport" ADD CONSTRAINT "NonConformanceReport_closedById_fkey" FOREIGN KEY ("closedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PunchListItem" ADD CONSTRAINT "PunchListItem_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PunchListItem" ADD CONSTRAINT "PunchListItem_raisedById_fkey" FOREIGN KEY ("raisedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PunchListItem" ADD CONSTRAINT "PunchListItem_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PunchListItem" ADD CONSTRAINT "PunchListItem_closedById_fkey" FOREIGN KEY ("closedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QualityChecklist" ADD CONSTRAINT "QualityChecklist_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QualityChecklist" ADD CONSTRAINT "QualityChecklist_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QualityChecklist" ADD CONSTRAINT "QualityChecklist_wirId_fkey" FOREIGN KEY ("wirId") REFERENCES "WorkInspectionRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentFile" ADD CONSTRAINT "DocumentFile_inspectionTestPlanId_fkey" FOREIGN KEY ("inspectionTestPlanId") REFERENCES "InspectionTestPlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentFile" ADD CONSTRAINT "DocumentFile_ncrId_fkey" FOREIGN KEY ("ncrId") REFERENCES "NonConformanceReport"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentFile" ADD CONSTRAINT "DocumentFile_punchListItemId_fkey" FOREIGN KEY ("punchListItemId") REFERENCES "PunchListItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentFile" ADD CONSTRAINT "DocumentFile_qualityChecklistId_fkey" FOREIGN KEY ("qualityChecklistId") REFERENCES "QualityChecklist"("id") ON DELETE SET NULL ON UPDATE CASCADE;
