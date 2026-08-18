import type { BudgetLine } from "@/modules/project-controls/types/project-controls.types";

export type ProcurementRequestStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "RFQ_IN_PROGRESS"
  | "ORDERED"
  | "CLOSED";

export type RfqStatus =
  | "DRAFT"
  | "SENT"
  | "CLOSED";

export type QuotationStatus =
  | "PENDING"
  | "RECEIVED"
  | "SELECTED"
  | "REJECTED";

export type PurchaseOrderStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "ISSUED"
  | "DELIVERED"
  | "CLOSED";

export type SafeUser = {
  id: string;
  fullName: string;
  jobTitle?: string | null;
};

export type SupplierType = "CONTRACTOR" | "SUPPLIER";

export type Supplier = {
  id: string;
  name: string;
  contactPerson?: string | null;
  email?: string | null;
  phone?: string | null;
  category?: string | null;
  supplierType?: SupplierType | null;
  specialization?: string | null;
  address?: string | null;
  commercialRegistrationNumber?: string | null;
  vatNumber?: string | null;
  nationalAddress?: string | null;
  iban?: string | null;
  notes?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

// The shape sent to create/replace line items — no id, since these
// are always submitted as a fresh full array.
export type QuotationLineItemInput = {
  description: string;
  unit?: string;
  quantity?: number;
  unitPrice?: number;
  totalPrice?: number;
  category?: string;
  notes?: string;
};

export type QuotationLineItem = {
  id: string;
  quotationId: string;
  description: string;
  unit?: string | null;
  quantity?: number | null;
  unitPrice?: number | null;
  totalPrice?: number | null;
  category?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Quotation = {
  id: string;
  projectId: string;
  rfqId?: string | null;
  rfq?: { id: string; rfqNumber: string } | null;
  supplierId: string;
  supplier: Supplier;
  quotationNumber?: string | null;
  quotationDate?: string | null;
  unitPrice?: number | null;
  totalPrice?: number | null;
  deliveryDays?: number | null;
  validUntil?: string | null;
  status: QuotationStatus;
  notes?: string | null;
  lineItems: QuotationLineItem[];
  createdAt: string;
  updatedAt: string;
};

export type Rfq = {
  id: string;
  procurementRequestId: string;
  rfqNumber: string;
  dueDate?: string | null;
  status: RfqStatus;
  notes?: string | null;
  sentById: string;
  sentBy: SafeUser;
  quotations: Quotation[];
  createdAt: string;
  updatedAt: string;
};

export type PurchaseOrder = {
  id: string;
  projectId: string;
  procurementRequestId?: string | null;
  quotationId?: string | null;
  poNumber: string;
  supplierId: string;
  supplier: Supplier;
  totalAmount: number;
  issueDate?: string | null;
  expectedDeliveryDate?: string | null;
  actualDeliveryDate?: string | null;
  status: PurchaseOrderStatus;
  notes?: string | null;
  budgetLineId?: string | null;
  budgetLine?: BudgetLine | null;
  createdById: string;
  createdBy: SafeUser;
  createdAt: string;
  updatedAt: string;
  procurementRequest?: {
    id: string;
    requestNumber: string;
    title: string;
  } | null;
};

export type ProcurementRequest = {
  id: string;
  projectId: string;
  requestNumber: string;
  title: string;
  description?: string | null;
  category?: string | null;
  quantity?: number | null;
  unit?: string | null;
  estimatedValue?: number | null;
  neededByDate?: string | null;
  status: ProcurementRequestStatus;
  requestedById: string;
  requestedBy: SafeUser;
  createdAt: string;
  updatedAt: string;
  rfqs?: { id: string }[];
  purchaseOrders?: {
    id: string;
    poNumber: string;
    status: PurchaseOrderStatus;
  }[];
};

export type ProcurementRequestDetail = Omit<
  ProcurementRequest,
  "rfqs" | "purchaseOrders"
> & {
  rfqs: Rfq[];
  purchaseOrders: PurchaseOrder[];
};

export type ProcurementRegisterEntry = {
  id: string;
  type:
    | "PROCUREMENT_REQUEST"
    | "PURCHASE_ORDER";
  number: string;
  title: string;
  status: string;
  party: string;
  amount: number | null;
  createdAt: string;
};
