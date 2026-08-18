import axiosInstance from "@/shared/lib/axios";

import {
  ProcurementRegisterEntry,
  ProcurementRequest,
  ProcurementRequestDetail,
  PurchaseOrder,
  Quotation,
  QuotationLineItemInput,
  Rfq,
  Supplier,
} from "./types";

const base = (projectId: string) =>
  `/projects/${projectId}/procurement`;

type SupplierPayload = {
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  category?: string;
  supplierType?: string;
  specialization?: string;
  address?: string;
  commercialRegistrationNumber?: string;
  vatNumber?: string;
  nationalAddress?: string;
  iban?: string;
  notes?: string;
};

export const suppliersService = {
  async getSuppliers(includeInactive = false) {
    const res = await axiosInstance.get<
      Supplier[]
    >("/suppliers", {
      params: includeInactive
        ? { includeInactive: "true" }
        : undefined,
    });

    return res.data;
  },

  async createSupplier(
    data: SupplierPayload,
  ) {
    const res = await axiosInstance.post(
      "/suppliers",
      data,
    );

    return res.data;
  },

  async updateSupplier(
    id: string,
    data: Partial<
      SupplierPayload & { isActive: boolean }
    >,
  ) {
    const res = await axiosInstance.patch(
      `/suppliers/${id}`,
      data,
    );

    return res.data;
  },
};

export const procurementService = {
  // ---- Procurement Requests ----
  async getRequests(projectId: string) {
    const res = await axiosInstance.get<
      ProcurementRequest[]
    >(`${base(projectId)}/requests`);

    return res.data;
  },

  async getRequestDetail(
    projectId: string,
    id: string,
  ) {
    const res = await axiosInstance.get<
      ProcurementRequestDetail
    >(`${base(projectId)}/requests/${id}`);

    return res.data;
  },

  async createRequest(
    projectId: string,
    data: {
      title: string;
      description?: string;
      category?: string;
      quantity?: number;
      unit?: string;
      estimatedValue?: number;
      neededByDate?: string;
    },
  ) {
    const res = await axiosInstance.post(
      `${base(projectId)}/requests`,
      data,
    );

    return res.data;
  },

  async updateRequestStatus(
    projectId: string,
    id: string,
    status: string,
  ) {
    const res = await axiosInstance.patch(
      `${base(projectId)}/requests/${id}/status`,
      { status },
    );

    return res.data;
  },

  async removeRequest(
    projectId: string,
    id: string,
  ) {
    const res = await axiosInstance.delete(
      `${base(projectId)}/requests/${id}`,
    );

    return res.data;
  },

  // ---- RFQs & Quotations ----
  async createRfq(
    projectId: string,
    requestId: string,
    data: {
      supplierIds: string[];
      dueDate?: string;
      notes?: string;
    },
  ) {
    const res = await axiosInstance.post<Rfq>(
      `${base(projectId)}/requests/${requestId}/rfqs`,
      data,
    );

    return res.data;
  },

  async getRfqsForRequest(
    projectId: string,
    requestId: string,
  ) {
    const res = await axiosInstance.get<Rfq[]>(
      `${base(projectId)}/requests/${requestId}/rfqs`,
    );

    return res.data;
  },

  async importRequestItems(
    projectId: string,
    requestId: string,
    file: File,
  ) {
    const formData = new FormData();
    formData.append("file", file);

    const res = await axiosInstance.post<{
      imported: number;
      skipped: number;
      detectedColumns: string[];
      skipReasons: string[];
    }>(
      `${base(projectId)}/requests/${requestId}/items/import`,
      formData,
      {
        headers: {
          "Content-Type":
            "multipart/form-data",
        },
      },
    );

    return res.data;
  },

  async downloadRequestPdf(
    projectId: string,
    requestId: string,
  ) {
    const res = await axiosInstance.get(
      `${base(projectId)}/requests/${requestId}/pdf`,
      { responseType: "blob" },
    );

    return res.data as Blob;
  },

  async updateQuotation(
    projectId: string,
    id: string,
    data: Partial<{
      supplierId: string;
      quotationNumber: string;
      quotationDate: string;
      unitPrice: number;
      totalPrice: number;
      deliveryDays: number;
      validUntil: string;
      status: string;
      notes: string;
      lineItems: QuotationLineItemInput[];
    }>,
  ) {
    const res = await axiosInstance.patch(
      `${base(projectId)}/quotations/${id}`,
      data,
    );

    return res.data;
  },

  // ---- Quotations database (standalone or RFQ-linked) ----
  async getQuotations(projectId: string) {
    const res = await axiosInstance.get<
      Quotation[]
    >(`${base(projectId)}/quotations`);

    return res.data;
  },

  async createQuotation(
    projectId: string,
    data: {
      supplierId: string;
      rfqId?: string;
      quotationNumber?: string;
      quotationDate?: string;
      validUntil?: string;
      deliveryDays?: number;
      notes?: string;
      lineItems?: QuotationLineItemInput[];
    },
  ) {
    const res = await axiosInstance.post<
      Quotation
    >(
      `${base(projectId)}/quotations`,
      data,
    );

    return res.data;
  },

  async extractQuotationPdf(
    projectId: string,
    file: File,
  ) {
    const formData = new FormData();
    formData.append("file", file);

    const res = await axiosInstance.post<{
      quotationNumber?: string;
      quotationDate?: string;
      validUntil?: string;
      deliveryDays?: number;
      supplierNameGuess?: string;
      matchedSupplierId?: string;
      lineItems: QuotationLineItemInput[];
      textPreview: string;
    }>(
      `${base(projectId)}/quotations/extract-pdf`,
      formData,
      {
        headers: {
          "Content-Type":
            "multipart/form-data",
        },
      },
    );

    return res.data;
  },

  async selectQuotation(
    projectId: string,
    quotationId: string,
    data: {
      expectedDeliveryDate?: string;
      budgetLineId?: string;
      notes?: string;
    },
  ) {
    const res =
      await axiosInstance.post<PurchaseOrder>(
        `${base(projectId)}/quotations/${quotationId}/select`,
        data,
      );

    return res.data;
  },

  // ---- Purchase Orders ----
  async createPurchaseOrder(
    projectId: string,
    data: {
      supplierId: string;
      totalAmount: number;
      procurementRequestId?: string;
      budgetLineId?: string;
      expectedDeliveryDate?: string;
      notes?: string;
    },
  ) {
    const res = await axiosInstance.post(
      `${base(projectId)}/purchase-orders`,
      data,
    );

    return res.data;
  },

  async getPurchaseOrders(projectId: string) {
    const res = await axiosInstance.get<
      PurchaseOrder[]
    >(`${base(projectId)}/purchase-orders`);

    return res.data;
  },

  async updatePurchaseOrder(
    projectId: string,
    id: string,
    data: Partial<{
      totalAmount: number;
      budgetLineId: string;
      expectedDeliveryDate: string;
      notes: string;
    }>,
  ) {
    const res = await axiosInstance.patch(
      `${base(projectId)}/purchase-orders/${id}`,
      data,
    );

    return res.data;
  },

  async updatePurchaseOrderStatus(
    projectId: string,
    id: string,
    status: string,
    actualDeliveryDate?: string,
  ) {
    const res = await axiosInstance.patch(
      `${base(projectId)}/purchase-orders/${id}/status`,
      { status, actualDeliveryDate },
    );

    return res.data;
  },

  // ---- Register ----
  async getProcurementRegister(
    projectId: string,
  ) {
    const res = await axiosInstance.get<
      ProcurementRegisterEntry[]
    >(`${base(projectId)}/register`);

    return res.data;
  },
};
