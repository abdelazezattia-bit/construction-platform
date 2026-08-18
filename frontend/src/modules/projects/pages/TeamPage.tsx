"use client";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { UserPlus, X } from "lucide-react";

import { Button } from "@/shared/ui/button";

import LoadingState from "@/shared/ui-states/LoadingState";

import EmptyState from "@/shared/ui-states/EmptyState";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

import { useCurrentUser } from "@/modules/users/hooks/useCurrentUser";

import { useProjectTasks } from "@/modules/tasks/hooks/useTasks";

import { useProjectMembers } from "../hooks/useProjectMembers";

import {
  removeProjectMember,
  updateProjectMemberRole,
} from "../services/projects.service";

import { ProjectRole } from "../types/projects.types";

import AddMemberDialog from "../components/AddMemberDialog";

const ROLES: ProjectRole[] = [
  "PROJECT_MANAGER",
  "TECHNICAL_OFFICE",
  "SITE_ENGINEER",
  "PROCUREMENT",
  "QA_QC",
  "PLANNER",
  "COST_CONTROL",
  "CONTRACTS",
  "ACCOUNTANT",
  "ACCOUNTS_MANAGER",
  "VIEWER",
];

type Props = {
  projectId: string;
};

export default function TeamPage({
  projectId,
}: Props) {
  const queryClient = useQueryClient();

  const {
    data: members = [],
    isLoading,
  } = useProjectMembers(projectId);

  const { data: currentUser } =
    useCurrentUser();

  const { data: tasks = [] } =
    useProjectTasks(projectId);

  const openTaskCounts = tasks.reduce(
    (acc, task) => {
      if (
        !task.assignedToId ||
        task.status === "COMPLETED" ||
        task.status === "CANCELLED"
      ) {
        return acc;
      }

      acc[task.assignedToId] =
        (acc[task.assignedToId] ?? 0) + 1;

      return acc;
    },
    {} as Record<string, number>,
  );

  const myMembership = members.find(
    (member) =>
      member.userId === currentUser?.id,
  );

  // Only the project manager or a system admin may add, remove or
  // re-role members — everyone else can see the team but not touch
  // it. The backend enforces this too; this just keeps the
  // controls from being shown to people who can't use them.
  const canManageTeam =
    currentUser?.role === "ADMIN" ||
    myMembership?.projectRole ===
      "PROJECT_MANAGER";

  async function handleRoleChange(
    userId: string,
    projectRole: string,
  ) {
    try {
      await updateProjectMemberRole(
        projectId,
        userId,
        projectRole as ProjectRole,
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "project",
          projectId,
          "members",
        ],
      });

      toast.success("Role updated");
    } catch {
      toast.error(
        "Failed to update role",
      );
    }
  }

  async function handleRemove(
    userId: string,
    fullName: string,
  ) {
    try {
      await removeProjectMember(
        projectId,
        userId,
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "project",
          projectId,
          "members",
        ],
      });

      await queryClient.invalidateQueries({
        queryKey: [
          "project",
          projectId,
          "dashboard",
        ],
      });

      toast.success(
        `${fullName} removed from project`,
      );
    } catch {
      toast.error(
        "Failed to remove member",
      );
    }
  }

  return (
    <div className="content-spacing">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1>Project Team</h1>

          <p className="text-muted-foreground">
            Members assigned to this
            project and their roles
          </p>
        </div>

        {canManageTeam && (
          <AddMemberDialog
            projectId={projectId}
          >
            <Button className="h-11 rounded-xl px-5">
              <UserPlus className="mr-2 h-4 w-4" />
              Add Member
            </Button>
          </AddMemberDialog>
        )}
      </div>

      {isLoading && <LoadingState />}

      {!isLoading &&
        !members.length && (
          <EmptyState
            title="No Team Members Yet"
            description="Add colleagues to this project to assign them tasks and track responsibilities."
          />
        )}

      {!isLoading &&
        members.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => (
              <div
                key={member.id}
                className="dashboard-card flex items-center gap-3 p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {member.user.fullName
                    .split(" ")
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join("")}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    {member.user.fullName}
                  </p>

                  <p className="truncate text-xs text-muted-foreground">
                    {member.user.jobTitle ??
                      member.user.email}
                  </p>

                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {openTaskCounts[
                      member.userId
                    ] ?? 0}{" "}
                    open task
                    {(openTaskCounts[
                      member.userId
                    ] ?? 0) === 1
                      ? ""
                      : "s"}
                  </p>
                </div>

                {canManageTeam ? (
                  <Select
                    value={
                      member.projectRole
                    }
                    onValueChange={(
                      value,
                    ) =>
                      handleRoleChange(
                        member.userId,
                        value,
                      )
                    }
                  >
                    <SelectTrigger className="h-8 w-[150px] rounded-lg text-xs">
                      <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                      {ROLES.map(
                        (role) => (
                          <SelectItem
                            key={role}
                            value={role}
                            className="text-xs"
                          >
                            {role.replace(
                              /_/g,
                              " ",
                            )}
                          </SelectItem>
                        ),
                      )}
                    </SelectContent>
                  </Select>
                ) : (
                  <span className="shrink-0 rounded-lg border px-2.5 py-1.5 text-xs text-muted-foreground">
                    {member.projectRole.replace(
                      /_/g,
                      " ",
                    )}
                  </span>
                )}

                {canManageTeam && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                    title="Remove from project"
                    onClick={() =>
                      handleRemove(
                        member.userId,
                        member.user
                          .fullName,
                      )
                    }
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
    </div>
  );
}
