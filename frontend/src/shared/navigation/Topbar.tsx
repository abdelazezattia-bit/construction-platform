"use client";

import { Bell, Menu } from "lucide-react";

import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/shared/ui/button";

import { Badge } from "@/shared/ui/badge";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

import { formatRelativeTime } from "@/shared/utils";

import { useNotifications } from "@/modules/notifications/hooks/useNotifications";

import {
  markAllNotificationsRead,
  markNotificationRead,
} from "@/modules/notifications/services/notifications.service";

type Props = {
  onMenuClick?: () => void;
};

export default function Topbar({
  onMenuClick,
}: Props) {
  const queryClient = useQueryClient();

  const { data: notifications = [] } =
    useNotifications();

  const unreadCount = notifications.filter(
    (item) => !item.isRead,
  ).length;

  async function handleOpenNotification(
    id: string,
  ) {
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
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b bg-background px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="lg:hidden"
          onClick={onMenuClick}
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div>
          <h1 className="text-lg font-semibold">
            Dashboard
          </h1>

          <p className="text-sm text-muted-foreground">
            Welcome back
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="relative"
            >
              <Bell className="h-5 w-5" />

              {unreadCount > 0 && (
                <Badge className="absolute -right-1 -top-1 h-5 min-w-5 justify-center rounded-full px-1 text-[10px]">
                  {unreadCount}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="w-80"
          >
            <div className="flex items-center justify-between px-2 py-1.5">
              <DropdownMenuLabel className="p-0">
                Notifications
              </DropdownMenuLabel>

              {unreadCount > 0 && (
                <button
                  className="text-xs text-primary hover:underline"
                  onClick={
                    handleMarkAllRead
                  }
                >
                  Mark all read
                </button>
              )}
            </div>

            <DropdownMenuSeparator />

            {!notifications.length && (
              <p className="px-2 py-4 text-center text-sm text-muted-foreground">
                No notifications yet
              </p>
            )}

            <div className="max-h-80 overflow-y-auto">
              {notifications.map(
                (notification) => (
                  <DropdownMenuItem
                    key={notification.id}
                    className="flex flex-col items-start gap-0.5 whitespace-normal py-2"
                    onClick={() =>
                      handleOpenNotification(
                        notification.id,
                      )
                    }
                  >
                    <div className="flex w-full items-center gap-2">
                      {!notification.isRead && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                      )}

                      <span className="font-medium">
                        {notification.title}
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground">
                      {notification.message}
                    </p>

                    <span className="text-[11px] text-muted-foreground">
                      {formatRelativeTime(
                        notification.createdAt,
                      )}
                    </span>
                  </DropdownMenuItem>
                ),
              )}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
