import axiosInstance from "@/shared/lib/axios";

import {
  DocumentFile,
  FileUploadPurpose,
  SupplierDocumentType,
} from "@/shared/types/document-file";

// A generic client for the DocumentFile endpoints that every
// document type exposes (RFIs, method statements, design
// calculations, material submittals, inspection requests,
// suppliers, quotations, purchase orders). Each caller just
// supplies its own nested list/upload URL — the shape and the
// delete route are identical everywhere.
export const documentFilesService = {
  async list(url: string) {
    const res =
      await axiosInstance.get<DocumentFile[]>(
        url,
      );

    return res.data;
  },

  async upload(
    url: string,
    file: File,
    purpose: FileUploadPurpose,
    supplierDocumentType?: SupplierDocumentType,
  ) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("purpose", purpose);

    if (supplierDocumentType) {
      formData.append(
        "supplierDocumentType",
        supplierDocumentType,
      );
    }

    const res =
      await axiosInstance.post<DocumentFile>(
        url,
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

  async remove(fileId: string) {
    const res = await axiosInstance.delete(
      `/document-files/${fileId}`,
    );

    return res.data;
  },
};
