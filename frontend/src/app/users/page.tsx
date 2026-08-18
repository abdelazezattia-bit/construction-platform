"use client";

import { useState } from "react";

import { UserPlus, Pencil } from "lucide-react";

import DashboardLayout from "@/shared/layouts/DashboardLayout";

import { Badge } from "@/shared/ui/badge";

import { Button } from "@/shared/ui/button";

import LoadingState from "@/shared/ui-states/LoadingState";

import EmptyState from "@/shared/ui-states/EmptyState";

import { useUsers } from "@/modules/users/hooks/useUsers";

import { useCurrentUser } from "@/modules/users/hooks/useCurrentUser";

import CreateUserDialog from "@/modules/users/components/CreateUserDialog";

import EditUserDialog from "@/modules/users/components/EditUserDialog";

export default function UsersRoute() {
  const { data: currentUser } =
    useCurrentUser();

  const isAdmin =
    currentUser?.role === "ADMIN";

  const [showInactive, setShowInactive] =
    useState(false);

  const { data: users = [], isLoading } =
    useUsers(isAdmin && showInactive);

  return (
    <DashboardLayout>
      <div className="content-spacing">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1>Users</h1>

            <p className="text-muted-foreground">
              Everyone with access to the
              platform
            </p>
          </div>

          <div className="flex items-center gap-3">
            {isAdmin && (
              <Button
                variant="outline"
                className="h-11 rounded-xl"
                onClick={() =>
                  setShowInactive(
                    (value) => !value,
                  )
                }
              >
                {showInactive
                  ? "Hide Inactive"
                  : "Show Inactive"}
              </Button>
            )}

            {isAdmin && (
              <CreateUserDialog>
                <Button className="h-11 rounded-xl px-5">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Add Team Member
                </Button>
              </CreateUserDialog>
            )}
          </div>
        </div>

        {isLoading && <LoadingState />}

        {!isLoading && !users.length && (
          <EmptyState
            title="No Users Found"
            description="Add your first team member to get started."
          />
        )}

        {!isLoading && users.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {users.map((user) => {
              const card = (
                <div
                  key={user.id}
                  className={`dashboard-card flex items-center gap-3 p-4 ${
                    !user.isActive
                      ? "opacity-60"
                      : ""
                  }`}
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {user.fullName
                      .split(" ")
                      .map(
                        (part) =>
                          part[0],
                      )
                      .slice(0, 2)
                      .join("")}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      {user.fullName}
                    </p>

                    <p className="truncate text-sm text-muted-foreground">
                      {user.jobTitle ??
                        user.email}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {!user.isActive && (
                      <Badge variant="secondary">
                        Inactive
                      </Badge>
                    )}

                    <Badge
                      variant={
                        user.role ===
                        "ADMIN"
                          ? "default"
                          : "secondary"
                      }
                    >
                      {user.role}
                    </Badge>

                    {isAdmin && (
                      <EditUserDialog
                        user={user}
                      >
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 shrink-0"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </EditUserDialog>
                    )}
                  </div>
                </div>
              );

              return card;
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
