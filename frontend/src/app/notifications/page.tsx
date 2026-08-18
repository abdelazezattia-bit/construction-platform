"use client";

import { useQueryClient } from "@tanstack/react-query";

import DashboardLayout from "@/shared/layouts/DashboardLayout";

import { Button } from "@/shared/ui/button";

import LoadingState from "@/shared/ui-states/LoadingState";

import EmptyState from "@/shared/ui-states/EmptyState";

import { formatRelativeTime } from "@/shared/utils";

import { useNotifications } from "@/modules/notifications/hooks/useNotifications";

import {
  markAllNotificationsRead,
  markNotificationRead,
} from "@/modules/notifications/services/notifications.service";

export default function NotificationsRoute() {
  const queryClient = useQueryClient();

  const {
    data: notifications = [],
    isLoading,
  } = useNotifications();

  const unreadCount = notifications.filter(
    (item) => !item.isRead,
  ).length;

  async function handleOpen(id: string) {
    await markNotificationRead(id);

    await queryClient.invalidateQueries({
      queryKey: ["notifications"],
    });
  }

  async function handleMarkAllRead() {
    await markAllNotificationsRead();

    await queryClient.invalidateQueries({
      queryKey: ["notifications"],
    });
  }

  return (
    <DashboardLayout>
      <div className="content-spacing">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1>Notifications</h1>

            <p className="text-muted-foreground">
              Everything that needs your
              attention
            </p>
          </div>

          {unreadCount > 0 && (
            <Button
              variant="outline"
              className="h-11 rounded-xl"
              onClick={handleMarkAllRead}
            >
              Mark all read (
              {unreadCount})
            </Button>
          )}
        </div>

        {isLoading && <LoadingState />}

        {!isLoading &&
          !notifications.length && (
            <EmptyState
              title="No Notifications"
              description="You're all caught up. New assignments and updates will show up here."
            />
          )}

        {!isLoading &&
          notifications.length > 0 && (
            <div className="dashboard-card divide-y">
              {notifications.map(
                (notification) => (
                  <button
                    key={notification.id}
                    className={`flex w-full items-start gap-3 p-4 text-left transition hover:bg-muted/50 ${
                      !notification.isRead
                        ? "bg-primary/5"
                        : ""
                    }`}
                    onClick={() =>
                      handleOpen(
                        notification.id,
                      )
                    }
                  >
                    {!notification.isRead && (
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="font-medium">
                        {notification.title}
                      </p>

                      <p className="text-sm text-muted-foreground">
                        {
                          notification.message
                        }
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatRelativeTime(
                          notification.createdAt,
                        )}
                      </p>
                    </div>
                  </button>
                ),
              )}
            </div>
          )}
      </div>
    </DashboardLayout>
  );
}
