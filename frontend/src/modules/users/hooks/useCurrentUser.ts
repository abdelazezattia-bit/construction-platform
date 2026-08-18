"use client";

import { useQuery } from "@tanstack/react-query";

import { getCurrentUserPayload } from "../services/auth-me.service";

import { getUser } from "../services/users.service";

export function useCurrentUser() {
  return useQuery({
    queryKey: ["current-user"],

    queryFn: async () => {
      const payload =
        await getCurrentUserPayload();

      return getUser(payload.sub);
    },
  });
}
