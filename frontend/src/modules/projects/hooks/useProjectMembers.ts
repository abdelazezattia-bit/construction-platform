"use client";

import { useQuery } from "@tanstack/react-query";

import { getProjectMembers } from "../services/projects.service";

export function useProjectMembers(
  projectId: string,
) {
  return useQuery({
    queryKey: [
      "project",
      projectId,
      "members",
    ],

    queryFn: () =>
      getProjectMembers(projectId),

    enabled: !!projectId,
  });
}
