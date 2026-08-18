import axiosInstance from "@/shared/lib/axios";

import {
  ContractDocument,
  ContractDocumentType,
  DocumentCategory,
} from "../types/contract-documents.types";

export const contractDocumentsService = {
  async getProjectDocuments(
    projectId: string,
  ) {
    const response =
      await axiosInstance.get<
        ContractDocument[]
      >(
        `/projects/${projectId}/contract-documents`,
      );

    return response.data;
  },

  async getDocumentHistory(
    projectId: string,
    documentId: string,
  ) {
    const response =
      await axiosInstance.get<
        ContractDocument[]
      >(
        `/projects/${projectId}/contract-documents/${documentId}/history`,
      );

    return response.data;
  },

  async uploadDocument(
    projectId: string,
    data: {
      title: string;
      description?: string;
      type: ContractDocumentType;
      category?: DocumentCategory;
      documentNumber?: string;
      file: File;
    },
  ) {
    const formData = new FormData();

    formData.append("title", data.title);

    if (data.description) {
      formData.append(
        "description",
        data.description,
      );
    }

    formData.append("type", data.type);

    if (data.category) {
      formData.append(
        "category",
        data.category,
      );
    }

    if (data.documentNumber) {
      formData.append(
        "documentNumber",
        data.documentNumber,
      );
    }

    formData.append("file", data.file);

    const response =
      await axiosInstance.post(
        `/projects/${projectId}/contract-documents`,
        formData,
        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        },
      );

    return response.data;
  },

  async uploadNewVersion(
    projectId: string,
    documentId: string,
    data: {
      title: string;
      type: ContractDocumentType;
      file: File;
    },
  ) {
    const formData = new FormData();

    formData.append("title", data.title);
    formData.append("type", data.type);
    formData.append("file", data.file);

    const response =
      await axiosInstance.post(
        `/projects/${projectId}/contract-documents/${documentId}/new-version`,
        formData,
        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        },
      );

    return response.data;
  },
};
