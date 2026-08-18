"use client";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/shared/react-query/query-keys";

import { getProject } from "../services/projects.service";

export function useProject(id: string) {
  return useQuery({
    queryKey:
      queryKeys.project(id),

    queryFn: () => getProject(id),

    enabled: Boolean(id),
  });
}
