import { DocumentFile } from "@/shared/types/document-file";

export type RfiStatus =
  | "OPEN"
  | "ANSWERED"
  | "CLOSED";

export interface Rfi {
  id: string;

  projectId: string;

  rfiNumber: string;

  subject: string;

  question: string;

  status: RfiStatus;

  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";

  answer?: string | null;

  dueDate?: string | null;

  answeredAt?: string | null;

  askedBy?: { id: string; fullName: string };

  answeredBy?: {
    id: string;
    fullName: string;
  } | null;

  files?: DocumentFile[];

  createdAt: string;
}

export type WorkflowStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "APPROVED_WITH_COMMENTS"
  | "REJECTED"
  | "REVISE_AND_RESUBMIT"
  | "CLOSED";

export interface EngineeringDoc {
  id: string;

  projectId: string;

  documentNumber?: string;

  materialNumber?: string;

  title: string;

  description?: string | null;

  manufacturer?: string | null;

  discipline?: string | null;

  status: WorkflowStatus;

  remarks?: string | null;

  submittedBy?: { id: string; fullName: string };

  reviewedBy?: {
    id: string;
    fullName: string;
  } | null;

  files?: DocumentFile[];

  createdAt: string;
}

export type DocumentRegisterType =
  | "SHOP_DRAWING"
  | "RFI"
  | "METHOD_STATEMENT"
  | "DESIGN_CALCULATION"
  | "MATERIAL_SUBMITTAL";

export interface DocumentRegisterEntry {
  id: string;

  type: DocumentRegisterType;

  number: string;

  title: string;

  status: string;

  submittedBy: string;

  createdAt: string;
}

export interface SubmissionPackage {
  id: string;

  projectId: string;

  packageNumber: string;

  title?: string | null;

  status:
    | "DRAFT"
    | "SUBMITTED"
    | "UNDER_REVIEW"
    | "CLOSED";

  submittedAt?: string | null;

  createdAt: string;

  revisions: {
    id: string;
    revisionLabel: string;
    drawing: {
      id: string;
      title: string;
      drawingNumber: string;
    };
  }[];
}
