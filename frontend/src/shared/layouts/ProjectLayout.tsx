"use client";

import { ReactNode } from "react";

import DashboardLayout from "./DashboardLayout";

import ProjectSidebar from "@/shared/navigation/ProjectSidebar";

import { Pencil } from "lucide-react";

import { Button } from "@/shared/ui/button";

import { useProject } from "@/modules/projects/hooks/useProject";

import EditProjectDialog from "@/modules/projects/components/EditProjectDialog";

import { useAuth } from "@/shared/hooks/useAuth";

import { useCurrentUser } from "@/modules/users/hooks/useCurrentUser";

const statusLabels: Record<string, string> = {
  PLANNING: "Planning",
  IN_PROGRESS: "Active",
  ON_HOLD: "On Hold",
  COMPLETED: "Completed",
};

function formatDeadline(
  endDate?: string | null,
) {
  if (!endDate) {
    return "No deadline set";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(new Date(endDate));
}

function formatMoney(
  value?: number | null,
) {
  if (value == null) return null;

  return `$${value.toLocaleString(
    undefined,
    { maximumFractionDigits: 0 },
  )}`;
}

type Props = {
  children: ReactNode;

  projectId: string;
};

export default function ProjectLayout({
  children,
  projectId,
}: Props) {
  const { isChecking } = useAuth();

  const {
    data: project,
    isLoading,
  } = useProject(projectId);

  const { data: currentUser } =
    useCurrentUser();

  const isAdmin =
    currentUser?.role === "ADMIN";

  if (isChecking) {
    return null;
  }

  const commercialDetails = project
    ? [
        project.location,
        project.ownerName &&
          `Owner: ${project.ownerName}`,
        project.consultantName &&
          `Consultant: ${project.consultantName}`,
        project.mainContractorName &&
          `Contractor: ${project.mainContractorName}`,
        formatMoney(
          project.contractValue,
        ) &&
          `Value: ${formatMoney(
            project.contractValue,
          )}`,
      ].filter(Boolean)
    : [];

  return (
    <DashboardLayout>
      <div className="content-spacing">
        <div className="dashboard-card p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Project
              </p>

              <h1 className="mt-1">
                {isLoading
                  ? "Loading…"
                  : project?.name ??
                    "Unknown Project"}
              </h1>

              <p className="mt-2 text-sm text-muted-foreground">
                {project?.code ?? ""}
              </p>

              {commercialDetails.length >
                0 && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {commercialDetails.join(
                    " · ",
                  )}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="rounded-xl border bg-muted/50 px-4 py-2">
                <p className="text-xs text-muted-foreground">
                  Status
                </p>

                <p className="text-sm font-semibold">
                  {project
                    ? statusLabels[
                        project.status
                      ]
                    : "—"}
                </p>
              </div>

              <div className="rounded-xl border bg-muted/50 px-4 py-2">
                <p className="text-xs text-muted-foreground">
                  Progress
                </p>

                <p className="text-sm font-semibold">
                  {project
                    ? `${project.progress}%`
                    : "—"}
                </p>
              </div>

              <div className="rounded-xl border bg-muted/50 px-4 py-2">
                <p className="text-xs text-muted-foreground">
                  Deadline
                </p>

                <p className="text-sm font-semibold">
                  {formatDeadline(
                    project?.endDate,
                  )}
                </p>
              </div>

              {project && isAdmin && (
                <EditProjectDialog
                  project={project}
                >
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-[52px] w-11 rounded-xl"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </EditProjectDialog>
              )}
            </div>
          </div>
        </div>

        <div className="dashboard-card overflow-hidden">
          <ProjectSidebar
            projectId={projectId}
          />
        </div>

        <div>{children}</div>
      </div>
    </DashboardLayout>
  );
}
