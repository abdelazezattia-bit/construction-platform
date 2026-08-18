export type MilestoneStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "DELAYED";

export interface Milestone {
  id: string;

  projectId: string;

  title: string;

  description?: string | null;

  plannedDate: string;

  actualDate?: string | null;

  status: MilestoneStatus;

  createdAt: string;
}

// ---- Bill of Quantities (BOQ) ----

export interface BoqItem {
  id: string;

  projectId: string;

  itemNumber: string;

  // Station / area / zone — the same CSI item number can
  // legitimately repeat at every location.
  location: string;

  // Finer subdivision within the location (e.g. "Valve Chamber"
  // within "Lifting Station 26") — usually blank on section
  // headers, set on real line items.
  subLocation: string;

  description: string;

  unit: string;

  contractQuantity: number;

  unitPrice: number;

  totalPrice: number;

  executedQuantity: number;

  executedValue: number;

  category?: string | null;

  // A section/discipline divider row from the source BOQ — carries
  // a description for context but no real quantity, price or
  // executed value, and is excluded from every total.
  isSectionHeader: boolean;

  sortOrder: number;

  createdById: string;

  createdBy?: { id: string; fullName: string };

  createdAt: string;
}

export interface BoqTotals {
  contractValue: number;
  executedValue: number;
  progressPercent: number;
}

export interface BoqCategoryTotals {
  category: string;
  contractValue: number;
  executedValue: number;
}

export interface BoqLocationTotals
  extends BoqTotals {
  location: string;

  // Same location total, split by discipline (civil, mechanical,
  // electrical...) so a station's cost can be read by trade too.
  categories: BoqCategoryTotals[];
}

export interface BoqSummary {
  items: BoqItem[];

  totals: BoqTotals;

  byLocation: BoqLocationTotals[];
}

// ---- Cost Control: Expenses (Budget Lines) ----

// How a cost is loaded into the budget.
export type CostClassification =
  | "DIRECT" // charged straight to a BOQ line item
  | "INDIRECT" // site-level overheads / general conditions
  | "HEAD_OFFICE"; // corporate / G&A overheads

export type IndirectCostCategory =
  | "SALARIES_WAGES"
  | "ACCOMMODATION"
  | "INSURANCE"
  | "VISA_SPONSORSHIP"
  | "SITE_PURCHASES"
  | "CATERING"
  | "FUEL_VEHICLES"
  | "OFFICE_RENT"
  | "UTILITIES"
  | "TRANSPORT_FREIGHT"
  | "BANK_CHARGES"
  | "SECURITY_SAFETY"
  | "TRAVEL"
  | "GOVERNMENT_FEES"
  | "COMMUNICATIONS"
  | "OFFICE_SUPPLIES"
  | "TESTING_INSPECTION"
  | "OFFICE_SITE_EQUIPMENT"
  | "OTHER";

export type HeadOfficeCostCategory =
  | "HEAD_OFFICE_OVERHEAD"
  | "PENALTIES"
  | "RISK_CONTINGENCY"
  | "BANK_GUARANTEES"
  | "FINANCING_COSTS"
  | "OTHER";

export interface BudgetLine {
  id: string;

  projectId: string;

  costClassification: CostClassification;

  boqItemId?: string | null;

  boqItem?: BoqItem | null;

  indirectCategory?:
    | IndirectCostCategory
    | null;

  headOfficeCategory?:
    | HeadOfficeCostCategory
    | null;

  description: string;

  budgetedAmount: number;

  actualAmount: number;

  createdAt: string;
}

export interface BudgetTotals {
  budgeted: number;
  actual: number;
}

export interface BudgetCategoryTotals {
  category: string;
  budgeted: number;
  actual: number;
}

export interface BudgetSummary {
  lines: BudgetLine[];

  totals: BudgetTotals & {
    direct: BudgetTotals;
    indirect: BudgetTotals;
    headOffice: BudgetTotals;
  };

  byIndirectCategory: BudgetCategoryTotals[];

  byHeadOfficeCategory: BudgetCategoryTotals[];
}

// ---- Financial Report ----

export interface BoqCategorySpend {
  category: string;
  contractValue: number;

  // Real money charged against items in this discipline (from
  // linked Direct budget lines) — distinct from the BOQ's own
  // executedQuantity-based physical progress.
  directBudgeted: number;
  directActual: number;
}

export interface BoqLocationSpend
  extends BoqLocationTotals {
  directBudgeted: number;
  directActual: number;
}

export interface TopSpendingItem {
  id: string;
  itemNumber: string;
  description: string;
  location: string;
  category?: string | null;
  contractValue: number;
  directBudgeted: number;
  directActual: number;
  variance: number;
}

export interface FinancialReport {
  generatedAt: string;

  expenses: BudgetSummary["totals"];

  byIndirectCategory: BudgetCategoryTotals[];

  byHeadOfficeCategory: BudgetCategoryTotals[];

  boq: BoqTotals;

  boqByLocation: BoqLocationSpend[];

  boqByCategory: BoqCategorySpend[];

  topSpendingItems: TopSpendingItem[];
}
