import { DocumentFile } from "@/shared/types/document-file";

export type MIRStatus =
  | "PENDING_INSPECTION"
  | "INSPECTED"
  | "APPROVED"
  | "REJECTED"
  | "CLOSED";

export type WIRStatus =
  | "REQUESTED"
  | "INSPECTED"
  | "APPROVED"
  | "REJECTED"
  | "CLOSED";

export interface InspectionRequest {
  id: string;

  projectId: string;

  requestNumber: string;

  title: string;

  description?: string | null;

  discipline?: string | null;

  status: MIRStatus | WIRStatus;

  scheduledDate?: string | null;

  inspectedAt?: string | null;

  remarks?: string | null;

  requestedById: string;

  inspectedById?: string | null;

  createdAt: string;

  requestedBy?: {
    id: string;
    fullName: string;
  };

  inspectedBy?: {
    id: string;
    fullName: string;
  } | null;

  files?: DocumentFile[];
}

// ---- Inspection Test Plans (ITP) ----

export type ItpStatus =
  | "DRAFT"
  | "ACTIVE"
  | "CLOSED";

export type InspectionPointType =
  | "HOLD_POINT"
  | "WITNESS_POINT"
  | "REVIEW"
  | "SURVEILLANCE";

export type InspectionPointStatus =
  | "PENDING"
  | "PASSED"
  | "FAILED"
  | "NOT_APPLICABLE";

export interface InspectionPoint {
  sequence: number;
  activity: string;
  pointType: InspectionPointType;
  referenceStandard?: string;
  responsibleParty?: string;
  status: InspectionPointStatus;
  remarks?: string;
}

export interface InspectionTestPlan {
  id: string;
  projectId: string;
  itpNumber: string;
  title: string;
  description?: string | null;
  discipline?: string | null;
  status: ItpStatus;
  items: InspectionPoint[];
  createdById: string;
  createdBy?: { id: string; fullName: string };
  createdAt: string;
  files?: DocumentFile[];
}

// ---- Non-Conformance Reports (NCR) ----

export type NcrSeverity =
  | "MINOR"
  | "MAJOR"
  | "CRITICAL";

export type NcrStatus =
  | "OPEN"
  | "CORRECTIVE_ACTION_PROPOSED"
  | "CLOSED";

export interface NonConformanceReport {
  id: string;
  projectId: string;
  ncrNumber: string;
  title: string;
  description: string;
  location?: string | null;
  discipline?: string | null;
  severity: NcrSeverity;
  status: NcrStatus;
  correctiveAction?: string | null;
  raisedById: string;
  assignedToId?: string | null;
  targetCloseDate?: string | null;
  closedAt?: string | null;
  closedById?: string | null;
  createdAt: string;

  raisedBy?: { id: string; fullName: string };
  assignedTo?: {
    id: string;
    fullName: string;
  } | null;
  closedBy?: {
    id: string;
    fullName: string;
  } | null;

  files?: DocumentFile[];
}

// ---- Punch List / Snag Items ----

export type PunchItemPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH";

export type PunchItemStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "CLOSED";

export interface PunchListItem {
  id: string;
  projectId: string;
  itemNumber: string;
  title: string;
  description?: string | null;
  location?: string | null;
  priority: PunchItemPriority;
  status: PunchItemStatus;
  raisedById: string;
  assignedToId?: string | null;
  dueDate?: string | null;
  resolvedAt?: string | null;
  closedById?: string | null;
  createdAt: string;

  raisedBy?: { id: string; fullName: string };
  assignedTo?: {
    id: string;
    fullName: string;
  } | null;
  closedBy?: {
    id: string;
    fullName: string;
  } | null;

  files?: DocumentFile[];
}

// ---- Quality Checklists ----

export type ChecklistStatus =
  | "DRAFT"
  | "IN_PROGRESS"
  | "COMPLETED";

export type ChecklistItemResult =
  | "PENDING"
  | "PASS"
  | "FAIL"
  | "NOT_APPLICABLE";

export interface ChecklistItem {
  sequence: number;
  description: string;
  result: ChecklistItemResult;
  remarks?: string;
}

export interface QualityChecklist {
  id: string;
  projectId: string;
  checklistNumber: string;
  title: string;
  discipline?: string | null;
  wirId?: string | null;
  status: ChecklistStatus;
  items: ChecklistItem[];
  createdById: string;
  createdBy?: { id: string; fullName: string };
  wir?: {
    id: string;
    requestNumber: string;
    title: string;
  } | null;
  createdAt: string;
  files?: DocumentFile[];
}

// ---- QA/QC Register ----

export type QaqcRegisterType =
  | "MIR"
  | "WIR"
  | "NCR"
  | "PUNCH_ITEM"
  | "CHECKLIST"
  | "ITP";

export interface QaqcRegisterEntry {
  id: string;
  type: QaqcRegisterType;
  number: string;
  title: string;
  status: string;
  by: string;
  createdAt: string;
}
