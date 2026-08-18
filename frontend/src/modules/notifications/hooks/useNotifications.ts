"use client";

import { useQuery } from "@tanstack/react-query";

import { getMyNotifications } from "../services/notifications.service";

export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],

    queryFn: getMyNotifications,

    refetchInterval: 15000,
  });
}
