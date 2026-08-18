export type ContractDocumentType =
  | "CONTRACT"
  | "SHOP_DRAWING"
  | "MATERIAL_SUBMITTAL"
  | "METHOD_STATEMENT"
  | "RFI"
  | "REPORT"
  | "OTHER";

export type DocumentCategory =
  | "ELECTRICAL"
  | "MECHANICAL"
  | "CIVIL"
  | "ARCHITECTURAL"
  | "STRUCTURAL"
  | "PROCUREMENT"
  | "CONTRACTS"
  | "GENERAL";

export interface ContractDocument {
  id: string;

  title: string;

  description?: string | null;

  type: ContractDocumentType;

  category?: DocumentCategory | null;

  documentNumber?: string | null;

  revisionLabel?: string | null;

  tags: string[];

  fileName: string;

  filePath: string;

  version: number;

  parentDocumentId?: string | null;

  projectId: string;

  createdById: string;

  createdAt: string;

  updatedAt: string;

  createdBy?: {
    id: string;
    fullName: string;
  };
}
