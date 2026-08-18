-- CreateEnum
CREATE TYPE "WorkflowStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'APPROVED_WITH_COMMENTS', 'REJECTED', 'REVISE_AND_RESUBMIT', 'CLOSED');

-- CreateEnum
CREATE TYPE "WorkflowAction" AS ENUM ('CREATE', 'SUBMIT', 'REVIEW', 'APPROVE', 'APPROVE_WITH_COMMENTS', 'REJECT', 'REQUEST_REVISION', 'CLOSE', 'REOPEN');

-- CreateEnum
CREATE TYPE "ApprovalDecision" AS ENUM ('PENDING', 'APPROVED', 'APPROVED_WITH_COMMENTS', 'REJECTED', 'REVISION_REQUIRED');

-- CreateEnum
CREATE TYPE "RevisionFileType" AS ENUM ('PDF', 'DWG', 'IFC', 'XLSX', 'IMAGE', 'CALCULATION', 'REFERENCE', 'OTHER');

-- CreateEnum
CREATE TYPE "SubmissionPackageStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'CLOSED');

-- CreateEnum
CREATE TYPE "EngineeringActivityAction" AS ENUM ('DRAWING_CREATED', 'REVISION_CREATED', 'REVISION_SUBMITTED', 'REVISION_APPROVED', 'REVISION_REJECTED', 'COMMENT_ADDED', 'FILE_UPLOADED', 'WORKFLOW_REOPENED');

-- CreateTable
CREATE TABLE "ShopDrawing" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "drawingNumber" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "discipline" "Discipline" NOT NULL,
    "description" TEXT,
    "currentRevisionId" TEXT,
    "currentStatus" "WorkflowStatus" NOT NULL DEFAULT 'DRAFT',
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "archivedAt" TIMESTAMP(3),

    CONSTRAINT "ShopDrawing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SubmissionPackage" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "packageNumber" TEXT NOT NULL,
    "title" TEXT,
    "status" "SubmissionPackageStatus" NOT NULL DEFAULT 'DRAFT',
    "submittedById" TEXT,
    "submittedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "archivedAt" TIMESTAMP(3),

    CONSTRAINT "SubmissionPackage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShopDrawingRevision" (
    "id" TEXT NOT NULL,
    "drawingId" TEXT NOT NULL,
    "submissionPackageId" TEXT,
    "revisionLabel" TEXT NOT NULL,
    "revisionSequence" INTEGER NOT NULL,
    "status" "WorkflowStatus" NOT NULL DEFAULT 'DRAFT',
    "submittedById" TEXT NOT NULL,
    "submittedAt" TIMESTAMP(3),
    "reviewedAt" TIMESTAMP(3),
    "approvedAt" TIMESTAMP(3),
    "consultantRemarks" TEXT,
    "internalRemarks" TEXT,
    "isCurrent" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "archivedAt" TIMESTAMP(3),

    CONSTRAINT "ShopDrawingRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RevisionFile" (
    "id" TEXT NOT NULL,
    "revisionId" TEXT NOT NULL,
    "type" "RevisionFileType" NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "fileName" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "extension" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "storageKey" TEXT NOT NULL,
    "storageProvider" TEXT NOT NULL,
    "uploadedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "RevisionFile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DrawingApproval" (
    "id" TEXT NOT NULL,
    "drawingId" TEXT NOT NULL,
    "revisionId" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "decision" "ApprovalDecision" NOT NULL DEFAULT 'PENDING',
    "remarks" TEXT,
    "decidedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "DrawingApproval_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DrawingComment" (
    "id" TEXT NOT NULL,
    "drawingId" TEXT NOT NULL,
    "revisionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "isInternal" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "DrawingComment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkflowTransaction" (
    "id" TEXT NOT NULL,
    "drawingId" TEXT NOT NULL,
    "revisionId" TEXT NOT NULL,
    "fromStatus" "WorkflowStatus",
    "toStatus" "WorkflowStatus" NOT NULL,
    "action" "WorkflowAction" NOT NULL,
    "remarks" TEXT,
    "actedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkflowTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EngineeringActivityLog" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "drawingId" TEXT,
    "revisionId" TEXT,
    "userId" TEXT NOT NULL,
    "action" "EngineeringActivityAction" NOT NULL,
    "description" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EngineeringActivityLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ShopDrawing_currentRevisionId_key" ON "ShopDrawing"("currentRevisionId");

-- CreateIndex
CREATE INDEX "ShopDrawing_projectId_idx" ON "ShopDrawing"("projectId");

-- CreateIndex
CREATE INDEX "ShopDrawing_drawingNumber_idx" ON "ShopDrawing"("drawingNumber");

-- CreateIndex
CREATE INDEX "ShopDrawing_discipline_idx" ON "ShopDrawing"("discipline");

-- CreateIndex
CREATE INDEX "ShopDrawing_currentStatus_idx" ON "ShopDrawing"("currentStatus");

-- CreateIndex
CREATE INDEX "SubmissionPackage_projectId_idx" ON "SubmissionPackage"("projectId");

-- CreateIndex
CREATE INDEX "SubmissionPackage_packageNumber_idx" ON "SubmissionPackage"("packageNumber");

-- CreateIndex
CREATE INDEX "SubmissionPackage_status_idx" ON "SubmissionPackage"("status");

-- CreateIndex
CREATE INDEX "ShopDrawingRevision_drawingId_idx" ON "ShopDrawingRevision"("drawingId");

-- CreateIndex
CREATE INDEX "ShopDrawingRevision_submissionPackageId_idx" ON "ShopDrawingRevision"("submissionPackageId");

-- CreateIndex
CREATE INDEX "ShopDrawingRevision_status_idx" ON "ShopDrawingRevision"("status");

-- CreateIndex
CREATE INDEX "ShopDrawingRevision_isCurrent_idx" ON "ShopDrawingRevision"("isCurrent");

-- CreateIndex
CREATE UNIQUE INDEX "ShopDrawingRevision_drawingId_revisionSequence_key" ON "ShopDrawingRevision"("drawingId", "revisionSequence");

-- CreateIndex
CREATE INDEX "RevisionFile_revisionId_idx" ON "RevisionFile"("revisionId");

-- CreateIndex
CREATE INDEX "RevisionFile_type_idx" ON "RevisionFile"("type");

-- CreateIndex
CREATE INDEX "RevisionFile_isPrimary_idx" ON "RevisionFile"("isPrimary");

-- CreateIndex
CREATE INDEX "DrawingApproval_drawingId_idx" ON "DrawingApproval"("drawingId");

-- CreateIndex
CREATE INDEX "DrawingApproval_revisionId_idx" ON "DrawingApproval"("revisionId");

-- CreateIndex
CREATE INDEX "DrawingApproval_reviewerId_idx" ON "DrawingApproval"("reviewerId");

-- CreateIndex
CREATE INDEX "DrawingApproval_decision_idx" ON "DrawingApproval"("decision");

-- CreateIndex
CREATE INDEX "DrawingComment_drawingId_idx" ON "DrawingComment"("drawingId");

-- CreateIndex
CREATE INDEX "DrawingComment_revisionId_idx" ON "DrawingComment"("revisionId");

-- CreateIndex
CREATE INDEX "DrawingComment_userId_idx" ON "DrawingComment"("userId");

-- CreateIndex
CREATE INDEX "WorkflowTransaction_drawingId_idx" ON "WorkflowTransaction"("drawingId");

-- CreateIndex
CREATE INDEX "WorkflowTransaction_revisionId_idx" ON "WorkflowTransaction"("revisionId");

-- CreateIndex
CREATE INDEX "WorkflowTransaction_action_idx" ON "WorkflowTransaction"("action");

-- CreateIndex
CREATE INDEX "WorkflowTransaction_toStatus_idx" ON "WorkflowTransaction"("toStatus");

-- CreateIndex
CREATE INDEX "EngineeringActivityLog_projectId_idx" ON "EngineeringActivityLog"("projectId");

-- CreateIndex
CREATE INDEX "EngineeringActivityLog_drawingId_idx" ON "EngineeringActivityLog"("drawingId");

-- CreateIndex
CREATE INDEX "EngineeringActivityLog_revisionId_idx" ON "EngineeringActivityLog"("revisionId");

-- CreateIndex
CREATE INDEX "EngineeringActivityLog_userId_idx" ON "EngineeringActivityLog"("userId");

-- CreateIndex
CREATE INDEX "EngineeringActivityLog_action_idx" ON "EngineeringActivityLog"("action");

-- AddForeignKey
ALTER TABLE "ShopDrawing" ADD CONSTRAINT "ShopDrawing_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShopDrawing" ADD CONSTRAINT "ShopDrawing_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShopDrawing" ADD CONSTRAINT "ShopDrawing_currentRevisionId_fkey" FOREIGN KEY ("currentRevisionId") REFERENCES "ShopDrawingRevision"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubmissionPackage" ADD CONSTRAINT "SubmissionPackage_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShopDrawingRevision" ADD CONSTRAINT "ShopDrawingRevision_drawingId_fkey" FOREIGN KEY ("drawingId") REFERENCES "ShopDrawing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShopDrawingRevision" ADD CONSTRAINT "ShopDrawingRevision_submissionPackageId_fkey" FOREIGN KEY ("submissionPackageId") REFERENCES "SubmissionPackage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShopDrawingRevision" ADD CONSTRAINT "ShopDrawingRevision_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RevisionFile" ADD CONSTRAINT "RevisionFile_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "ShopDrawingRevision"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RevisionFile" ADD CONSTRAINT "RevisionFile_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DrawingApproval" ADD CONSTRAINT "DrawingApproval_drawingId_fkey" FOREIGN KEY ("drawingId") REFERENCES "ShopDrawing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DrawingApproval" ADD CONSTRAINT "DrawingApproval_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "ShopDrawingRevision"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DrawingApproval" ADD CONSTRAINT "DrawingApproval_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DrawingComment" ADD CONSTRAINT "DrawingComment_drawingId_fkey" FOREIGN KEY ("drawingId") REFERENCES "ShopDrawing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DrawingComment" ADD CONSTRAINT "DrawingComment_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "ShopDrawingRevision"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DrawingComment" ADD CONSTRAINT "DrawingComment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkflowTransaction" ADD CONSTRAINT "WorkflowTransaction_drawingId_fkey" FOREIGN KEY ("drawingId") REFERENCES "ShopDrawing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkflowTransaction" ADD CONSTRAINT "WorkflowTransaction_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "ShopDrawingRevision"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EngineeringActivityLog" ADD CONSTRAINT "EngineeringActivityLog_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EngineeringActivityLog" ADD CONSTRAINT "EngineeringActivityLog_drawingId_fkey" FOREIGN KEY ("drawingId") REFERENCES "ShopDrawing"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EngineeringActivityLog" ADD CONSTRAINT "EngineeringActivityLog_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "ShopDrawingRevision"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EngineeringActivityLog" ADD CONSTRAINT "EngineeringActivityLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
