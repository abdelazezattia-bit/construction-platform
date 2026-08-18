"use client";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/shared/react-query/query-keys";

import { getProjectOverview } from "../services/projects.service";

export function useProjectOverview(
  id: string,
) {
  return useQuery({
    queryKey:
      queryKeys.projectOverview(id),

    queryFn: () =>
      getProjectOverview(id),

    enabled: Boolean(id),
  });
}
