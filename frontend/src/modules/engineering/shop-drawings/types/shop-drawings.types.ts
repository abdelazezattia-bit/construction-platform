export type WorkflowStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED";

export type RevisionFileType =
  | "PDF"
  | "DWG"
  | "IFC"
  | "XLSX"
  | "IMAGE"
  | "CALCULATION"
  | "REFERENCE"
  | "OTHER";

export type RevisionFilePurpose =
  | "SUBMITTED"
  | "APPROVED_RETURNED"
  | "REVISED"
  | "REFERENCE"
  | "OTHER";

export interface RevisionFile {
  id: string;
  revisionId: string;
  type: RevisionFileType;
  purpose: RevisionFilePurpose;
  isPrimary: boolean;
  fileName: string;
  originalName: string;
  mimeType: string;
  extension: string;
  fileSize: number;
  storageKey: string;
  storageProvider: string;
  uploadedById: string;
  createdAt: string;
  deletedAt: string | null;
}

export interface DrawingComment {
  id: string;
  drawingId: string;
  revisionId: string;
  userId: string;
  content: string;
  isInternal: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ShopDrawingRevision {
  id: string;
  drawingId: string;
  submissionPackageId: string | null;
  revisionLabel: string;
  revisionSequence: number;
  status: WorkflowStatus;
  submittedById: string;
  submittedAt: string | null;
  reviewedAt: string | null;
  approvedAt: string | null;
  consultantRemarks: string | null;
  internalRemarks: string | null;
  isCurrent: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  archivedAt: string | null;

  files?: RevisionFile[];

  comments?: DrawingComment[];
}

export interface ShopDrawing {
  id: string;
  projectId: string;
  drawingNumber: string;
  title: string;
  discipline: string;
  description: string | null;
  currentRevisionId: string | null;
  currentStatus: WorkflowStatus;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  archivedAt: string | null;

  currentRevision: ShopDrawingRevision | null;

  revisions: ShopDrawingRevision[];
}