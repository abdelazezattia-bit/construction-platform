import {
  CostClassification,
  HeadOfficeCostCategory,
  IndirectCostCategory,
} from "./types/project-controls.types";

export const COST_CLASSIFICATION_LABELS: Record<
  CostClassification,
  string
> = {
  DIRECT: "Direct Cost",
  INDIRECT: "Indirect Cost",
  HEAD_OFFICE: "Head Office / G&A",
};

export const COST_CLASSIFICATION_HINTS: Record<
  CostClassification,
  string
> = {
  DIRECT:
    "Charged straight to a Bill of Quantities (BOQ) line item",
  INDIRECT:
    "Site-level overheads — general conditions of running the site",
  HEAD_OFFICE:
    "Corporate / G&A overheads carried by head office",
};

export const COST_CLASSIFICATION_COLORS: Record<
  CostClassification,
  string
> = {
  DIRECT:
    "bg-blue-100 text-blue-700 border-blue-200",
  INDIRECT:
    "bg-amber-100 text-amber-700 border-amber-200",
  HEAD_OFFICE:
    "bg-purple-100 text-purple-700 border-purple-200",
};

export const INDIRECT_CATEGORY_LABELS: Record<
  IndirectCostCategory,
  string
> = {
  SALARIES_WAGES: "Salaries & Wages",
  ACCOMMODATION: "Accommodation",
  INSURANCE: "Insurance",
  VISA_SPONSORSHIP:
    "Visa & Sponsorship Transfer",
  SITE_PURCHASES:
    "Indirect Site Purchases",
  CATERING: "Catering / Meals",
  FUEL_VEHICLES: "Fuel & Vehicles",
  OFFICE_RENT: "Office / Apartment Rent",
  UTILITIES: "Utilities (Electricity, etc.)",
  TRANSPORT_FREIGHT: "Transport & Freight",
  BANK_CHARGES: "Bank Charges & Fees",
  SECURITY_SAFETY: "Security & Safety",
  TRAVEL: "Travel (Flights, Car Rental)",
  GOVERNMENT_FEES:
    "Government Fees & Subscriptions",
  COMMUNICATIONS: "Communications (Phone, Internet)",
  OFFICE_SUPPLIES: "Office Supplies",
  TESTING_INSPECTION:
    "Testing & Inspection",
  OFFICE_SITE_EQUIPMENT:
    "Office / Site Equipment",
  OTHER: "Other Indirect",
};

export const HEAD_OFFICE_CATEGORY_LABELS: Record<
  HeadOfficeCostCategory,
  string
> = {
  HEAD_OFFICE_OVERHEAD:
    "Head Office Overhead",
  PENALTIES: "Penalties & Fines",
  RISK_CONTINGENCY: "Risk & Contingency",
  BANK_GUARANTEES: "Bank Guarantees",
  FINANCING_COSTS: "Financing Costs",
  OTHER: "Other Head Office",
};
