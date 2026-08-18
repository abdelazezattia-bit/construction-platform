"use client";

import { useQuery } from "@tanstack/react-query";

import { getUsers } from "../services/users.service";

export function useUsers(
  includeInactive = false,
) {
  return useQuery({
    queryKey: ["users", includeInactive],

    queryFn: () =>
      getUsers(includeInactive),
  });
}
