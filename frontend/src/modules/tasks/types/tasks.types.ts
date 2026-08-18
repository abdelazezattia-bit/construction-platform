export type TaskStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "BLOCKED"
  | "COMPLETED"
  | "CANCELLED"
  | "ON_HOLD";

export type TaskPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "URGENT";

export type TaskDepartment =
  | "SITE"
  | "TECHNICAL_OFFICE"
  | "PROCUREMENT"
  | "CONTRACTS"
  | "COST_CONTROL"
  | "PLANNING"
  | "ESTIMATION"
  | "QA_QC"
  | "HSE"
  | "FINANCE"
  | "HR"
  | "IT"
  | "GENERAL";

export interface Task {
  id: string;

  title: string;

  description?: string | null;

  status: TaskStatus;

  priority: TaskPriority;

  department: TaskDepartment;

  startDate?: string | null;

  dueDate?: string | null;

  completedAt?: string | null;

  projectId: string;

  assignedToId?: string | null;

  createdById: string;

  createdAt: string;

  updatedAt: string;

  assignedTo?: {
    id: string;
    fullName: string;
  } | null;

  createdBy?: {
    id: string;
    fullName: string;
  };

  project?: {
    id: string;
    name: string;
    code: string;
  };
}

export interface TaskComment {
  id: string;

  content: string;

  taskId: string;

  userId: string;

  createdAt: string;

  user?: {
    id: string;
    fullName: string;
  };
}

export interface TaskAttachment {
  id: string;

  fileName: string;

  filePath: string;

  mimeType: string;

  taskId: string;

  uploadedById: string;

  createdAt: string;

  uploadedBy?: {
    id: string;
    fullName: string;
  };
}
