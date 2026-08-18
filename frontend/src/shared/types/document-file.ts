export type FileUploadPurpose =
  | "SUBMITTED"
  | "APPROVED_RETURNED"
  | "REVISED"
  | "REFERENCE"
  | "OTHER";

export type SupplierDocumentType =
  | "COMMERCIAL_REGISTRATION"
  | "VAT_CERTIFICATE"
  | "NATIONAL_ADDRESS"
  | "IBAN_CERTIFICATE"
  | "OTHER";

export type DocumentFile = {
  id: string;
  purpose: FileUploadPurpose;
  supplierDocumentType?: SupplierDocumentType | null;
  fileName: string;
  originalName: string;
  mimeType: string;
  filePath: string;
  fileSize: number;
  uploadedById: string;
  uploadedBy: {
    id: string;
    fullName: string;
    jobTitle?: string | null;
  };
  createdAt: string;
};

export const FILE_PURPOSE_LABELS: Record<
  FileUploadPurpose,
  string
> = {
  SUBMITTED: "Submitted",
  APPROVED_RETURNED: "Approved / Returned",
  REVISED: "Revised",
  REFERENCE: "Reference",
  OTHER: "Other",
};

export const FILE_PURPOSE_COLORS: Record<
  FileUploadPurpose,
  string
> = {
  SUBMITTED:
    "bg-blue-100 text-blue-700 border-blue-200",
  APPROVED_RETURNED:
    "bg-emerald-100 text-emerald-700 border-emerald-200",
  REVISED:
    "bg-amber-100 text-amber-700 border-amber-200",
  REFERENCE:
    "bg-zinc-100 text-zinc-700 border-zinc-200",
  OTHER:
    "bg-zinc-100 text-zinc-700 border-zinc-200",
};

export const SUPPLIER_DOCUMENT_TYPE_LABELS: Record<
  SupplierDocumentType,
  string
> = {
  COMMERCIAL_REGISTRATION: "Commercial Registration",
  VAT_CERTIFICATE: "VAT Certificate",
  NATIONAL_ADDRESS: "National Address",
  IBAN_CERTIFICATE: "IBAN Certificate",
  OTHER: "Other Document",
};
