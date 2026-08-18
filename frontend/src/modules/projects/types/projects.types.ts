export type ProjectStatus =
  | "PLANNING"
  | "IN_PROGRESS"
  | "ON_HOLD"
  | "COMPLETED";

export interface Project {
  id: string;

  name: string;

  code: string;

  description?: string | null;

  status: ProjectStatus;

  progress: number;

  location?: string | null;

  startDate?: string;

  endDate?: string | null;

  contractValue?: number | null;

  ownerName?: string | null;

  consultantName?: string | null;

  mainContractorName?: string | null;
}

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

export interface ProjectActivity {
  id: string;

  description: string;

  userName: string;

  createdAt: string;
}

export interface ProjectDeadline {
  id: string;

  title: string;

  dueDate: string;

  priority: TaskPriority;

  status: TaskStatus;
}

export type ProjectRole =
  | "PROJECT_MANAGER"
  | "TECHNICAL_OFFICE"
  | "SITE_ENGINEER"
  | "PROCUREMENT"
  | "QA_QC"
  | "PLANNER"
  | "COST_CONTROL"
  | "CONTRACTS"
  | "ACCOUNTANT"
  | "ACCOUNTS_MANAGER"
  | "VIEWER";

export interface ProjectMember {
  id: string;

  userId: string;

  projectId: string;

  projectRole: ProjectRole;

  assignedAt: string;

  user: {
    id: string;
    fullName: string;
    email: string;
    jobTitle?: string | null;
    avatar?: string | null;
  };
}

export interface ProjectTeamMember {
  id: string;

  fullName: string;

  jobTitle?: string | null;

  avatar?: string | null;

  projectRole: string;
}

export interface ProjectOverview {
  project: Project;

  totalTasks: number;

  openTasks: number;

  inProgressTasks: number;

  completedTasks: number;

  blockedTasks: number;

  delayedTasks: number;

  totalDocuments: number;

  documentsThisMonth: number;

  pendingSubmittals: number;

  underReviewSubmittals: number;

  recentActivities: ProjectActivity[];

  upcomingDeadlines: ProjectDeadline[];

  team: ProjectTeamMember[];
}
