"use client";

import { useQuery } from "@tanstack/react-query";

import { engineeringDocsService } from "./service";

export function useDocumentRegister(
  projectId: string,
) {
  return useQuery({
    queryKey: [
      "document-register",
      projectId,
    ],

    queryFn: () =>
      engineeringDocsService.getDocumentRegister(
        projectId,
      ),

    enabled: !!projectId,
  });
}

export function useRfis(projectId: string) {
  return useQuery({
    queryKey: ["rfis", projectId],

    queryFn: () =>
      engineeringDocsService.getRfis(
        projectId,
      ),

    enabled: !!projectId,
  });
}

export function useMethodStatements(
  projectId: string,
) {
  return useQuery({
    queryKey: [
      "method-statements",
      projectId,
    ],

    queryFn: () =>
      engineeringDocsService.getMethodStatements(
        projectId,
      ),

    enabled: !!projectId,
  });
}

export function useDesignCalculations(
  projectId: string,
) {
  return useQuery({
    queryKey: [
      "design-calculations",
      projectId,
    ],

    queryFn: () =>
      engineeringDocsService.getDesignCalculations(
        projectId,
      ),

    enabled: !!projectId,
  });
}

export function useMaterialSubmittals(
  projectId: string,
) {
  return useQuery({
    queryKey: [
      "material-submittals",
      projectId,
    ],

    queryFn: () =>
      engineeringDocsService.getMaterialSubmittals(
        projectId,
      ),

    enabled: !!projectId,
  });
}

export function useSubmissionPackages(
  projectId: string,
) {
  return useQuery({
    queryKey: [
      "submission-packages",
      projectId,
    ],

    queryFn: () =>
      engineeringDocsService.getSubmissionPackages(
        projectId,
      ),

    enabled: !!projectId,
  });
}
