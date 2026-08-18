-- CreateEnum
CREATE TYPE "RFIStatus" AS ENUM ('OPEN', 'ANSWERED', 'CLOSED');

-- CreateTable
CREATE TABLE "RFI" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "rfiNumber" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "status" "RFIStatus" NOT NULL DEFAULT 'OPEN',
    "priority" "TaskPriority" NOT NULL DEFAULT 'MEDIUM',
    "answer" TEXT,
    "dueDate" TIMESTAMP(3),
    "answeredAt" TIMESTAMP(3),
    "askedById" TEXT NOT NULL,
    "answeredById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RFI_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MethodStatement" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "documentNumber" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "status" "WorkflowStatus" NOT NULL DEFAULT 'DRAFT',
    "fileName" TEXT,
    "filePath" TEXT,
    "remarks" TEXT,
    "submittedById" TEXT NOT NULL,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MethodStatement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DesignCalculation" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "documentNumber" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "discipline" "Discipline",
    "status" "WorkflowStatus" NOT NULL DEFAULT 'DRAFT',
    "fileName" TEXT,
    "filePath" TEXT,
    "remarks" TEXT,
    "submittedById" TEXT NOT NULL,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DesignCalculation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MaterialSubmittal" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "materialNumber" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "manufacturer" TEXT,
    "status" "WorkflowStatus" NOT NULL DEFAULT 'DRAFT',
    "fileName" TEXT,
    "filePath" TEXT,
    "remarks" TEXT,
    "submittedById" TEXT NOT NULL,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MaterialSubmittal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RFI_projectId_idx" ON "RFI"("projectId");

-- CreateIndex
CREATE INDEX "RFI_status_idx" ON "RFI"("status");

-- CreateIndex
CREATE INDEX "MethodStatement_projectId_idx" ON "MethodStatement"("projectId");

-- CreateIndex
CREATE INDEX "MethodStatement_status_idx" ON "MethodStatement"("status");

-- CreateIndex
CREATE INDEX "DesignCalculation_projectId_idx" ON "DesignCalculation"("projectId");

-- CreateIndex
CREATE INDEX "DesignCalculation_status_idx" ON "DesignCalculation"("status");

-- CreateIndex
CREATE INDEX "MaterialSubmittal_projectId_idx" ON "MaterialSubmittal"("projectId");

-- CreateIndex
CREATE INDEX "MaterialSubmittal_status_idx" ON "MaterialSubmittal"("status");

-- AddForeignKey
ALTER TABLE "RFI" ADD CONSTRAINT "RFI_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RFI" ADD CONSTRAINT "RFI_askedById_fkey" FOREIGN KEY ("askedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RFI" ADD CONSTRAINT "RFI_answeredById_fkey" FOREIGN KEY ("answeredById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MethodStatement" ADD CONSTRAINT "MethodStatement_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MethodStatement" ADD CONSTRAINT "MethodStatement_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MethodStatement" ADD CONSTRAINT "MethodStatement_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DesignCalculation" ADD CONSTRAINT "DesignCalculation_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DesignCalculation" ADD CONSTRAINT "DesignCalculation_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DesignCalculation" ADD CONSTRAINT "DesignCalculation_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaterialSubmittal" ADD CONSTRAINT "MaterialSubmittal_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaterialSubmittal" ADD CONSTRAINT "MaterialSubmittal_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaterialSubmittal" ADD CONSTRAINT "MaterialSubmittal_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
