"use client";

import { useQuery } from "@tanstack/react-query";

import { contractDocumentsService } from "../services/contract-documents.service";

export function useProjectDocuments(
  projectId: string,
) {
  return useQuery({
    queryKey: [
      "contract-documents",
      projectId,
    ],

    queryFn: () =>
      contractDocumentsService.getProjectDocuments(
        projectId,
      ),

    enabled: !!projectId,
  });
}

export function useDocumentHistory(
  projectId: string,
  documentId: string,
) {
  return useQuery({
    queryKey: [
      "contract-documents",
      projectId,
      documentId,
      "history",
    ],

    queryFn: () =>
      contractDocumentsService.getDocumentHistory(
        projectId,
        documentId,
      ),

    enabled: !!projectId && !!documentId,
  });
}
