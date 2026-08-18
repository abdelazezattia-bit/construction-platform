"use client";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/shared/react-query/query-keys";

import { getProjects } from "../services/projects.service";

export function useProjects() {
  return useQuery({
    queryKey:
      queryKeys.projects,

    queryFn: async () => {
      try {
        return await getProjects();
      } catch (error) {
        console.error(error);

        return [];
      }
    },
  });
}