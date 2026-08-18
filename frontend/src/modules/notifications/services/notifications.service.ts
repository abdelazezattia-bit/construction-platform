import { api } from "@/shared/services/api";

import { AppNotification } from "../types/notifications.types";

export async function getMyNotifications(): Promise<
  AppNotification[]
> {
  const response = await api.get(
    "/notifications/my",
  );

  return response.data;
}

export async function markNotificationRead(
  id: string,
) {
  const response = await api.patch(
    `/notifications/${id}/read`,
  );

  return response.data;
}

export async function markAllNotificationsRead() {
  const response = await api.patch(
    "/notifications/read-all",
  );

  return response.data;
}
