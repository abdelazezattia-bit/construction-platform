"use client";

import { useQuery } from "@tanstack/react-query";

import { projectControlsService } from "../services/project-controls.service";

export function useMilestones(
  projectId: string,
) {
  return useQuery({
    queryKey: ["milestones", projectId],

    queryFn: () =>
      projectControlsService.getMilestones(
        projectId,
      ),

    enabled: !!projectId,
  });
}

export function useBudgetLines(
  projectId: string,
) {
  return useQuery({
    queryKey: ["budget-lines", projectId],

    queryFn: () =>
      projectControlsService.getBudgetLines(
        projectId,
      ),

    enabled: !!projectId,
  });
}

export function useBoqItems(
  projectId: string,
) {
  return useQuery({
    queryKey: ["boq-items", projectId],

    queryFn: () =>
      projectControlsService.getBoqItems(
        projectId,
      ),

    enabled: !!projectId,
  });
}

export function useFinancialReport(
  projectId: string,
) {
  return useQuery({
    queryKey: [
      "financial-report",
      projectId,
    ],

    queryFn: () =>
      projectControlsService.getFinancialReport(
        projectId,
      ),

    enabled: !!projectId,
  });
}
