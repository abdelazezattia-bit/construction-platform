"use client";

import { useParams } from "next/navigation";

import {
  ListChecks,
  FileText,
  FileClock,
  TrendingUp,
  Clock,
  AlertCircle,
} from "lucide-react";

import ProjectLayout from "@/shared/layouts/ProjectLayout";

import { Badge } from "@/shared/ui/badge";

import LoadingState from "@/shared/ui-states/LoadingState";

import ErrorState from "@/shared/ui-states/ErrorState";

import {
  formatDate,
  formatRelativeTime,
} from "@/shared/utils";

import { useProjectOverview } from "@/modules/projects/hooks/useProjectOverview";

const priorityColors: Record<string, string> = {
  LOW: "bg-zinc-100 text-zinc-700 border-zinc-200",
  MEDIUM:
    "bg-blue-100 text-blue-700 border-blue-200",
  HIGH: "bg-amber-100 text-amber-700 border-amber-200",
  URGENT: "bg-red-100 text-red-700 border-red-200",
};

export default function ProjectOverviewPage() {
  const params = useParams<{ id: string }>();

  const projectId = params.id;

  const {
    data: overview,
    isLoading,
    isError,
    refetch,
  } = useProjectOverview(projectId);

  return (
    <ProjectLayout projectId={projectId}>
      {isLoading && <LoadingState />}

      {isError && (
        <ErrorState onRetry={refetch} />
      )}

      {overview && (
        <div className="content-spacing">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="dashboard-card p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm text-muted-foreground">
                  Overall Progress
                </h3>

                <TrendingUp className="h-4 w-4 text-primary" />
              </div>

              <p className="mt-4 text-4xl font-bold">
                {overview.project.progress}%
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                {overview.project.status ===
                "ON_HOLD"
                  ? "On Hold"
                  : "On Track"}
              </p>
            </div>

            <div className="dashboard-card p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm text-muted-foreground">
                  Total Tasks
                </h3>

                <ListChecks className="h-4 w-4 text-primary" />
              </div>

              <p className="mt-4 text-4xl font-bold">
                {overview.totalTasks}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                {overview.completedTasks}{" "}
                Completed
              </p>
            </div>

            <div className="dashboard-card p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm text-muted-foreground">
                  Contract Documents
                </h3>

                <FileText className="h-4 w-4 text-primary" />
              </div>

              <p className="mt-4 text-4xl font-bold">
                {overview.totalDocuments}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                {
                  overview.documentsThisMonth
                }{" "}
                This Month
              </p>
            </div>

            <div className="dashboard-card p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm text-muted-foreground">
                  Pending Submittals
                </h3>

                <FileClock className="h-4 w-4 text-primary" />
              </div>

              <p className="mt-4 text-4xl font-bold">
                {
                  overview.pendingSubmittals
                }
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                {
                  overview.underReviewSubmittals
                }{" "}
                Under Review
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="dashboard-card p-6">
              <h3 className="mb-4 font-semibold">
                Recent Activities
              </h3>

              {overview.recentActivities
                .length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No recent activity yet.
                </p>
              )}

              <div className="space-y-4">
                {overview.recentActivities.map(
                  (activity) => (
                    <div
                      key={activity.id}
                      className="flex items-start justify-between gap-3 border-b pb-3 last:border-0 last:pb-0"
                    >
                      <div>
                        <p className="text-sm font-medium">
                          {
                            activity.description
                          }
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          by{" "}
                          {activity.userName}
                        </p>
                      </div>

                      <span className="whitespace-nowrap text-xs text-muted-foreground">
                        {formatRelativeTime(
                          activity.createdAt,
                        )}
                      </span>
                    </div>
                  ),
                )}
              </div>
            </div>

            <div className="dashboard-card p-6">
              <h3 className="mb-4 font-semibold">
                Upcoming Deadlines
              </h3>

              {overview.upcomingDeadlines
                .length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No upcoming deadlines.
                </p>
              )}

              <div className="space-y-4">
                {overview.upcomingDeadlines.map(
                  (deadline) => {
                    const isOverdue =
                      new Date(
                        deadline.dueDate,
                      ) < new Date();

                    return (
                      <div
                        key={deadline.id}
                        className="flex items-start justify-between gap-3 border-b pb-3 last:border-0 last:pb-0"
                      >
                        <div className="flex items-start gap-2">
                          {isOverdue && (
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                          )}

                          {!isOverdue && (
                            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                          )}

                          <div>
                            <p className="text-sm font-medium">
                              {deadline.title}
                            </p>

                            <p
                              className={`mt-1 text-xs ${
                                isOverdue
                                  ? "font-semibold text-red-600"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {formatDate(
                                deadline.dueDate,
                              )}
                            </p>
                          </div>
                        </div>

                        <Badge
                          className={
                            priorityColors[
                              deadline
                                .priority
                            ]
                          }
                        >
                          {deadline.priority}
                        </Badge>
                      </div>
                    );
                  },
                )}
              </div>
            </div>
          </div>

          <div className="dashboard-card p-6">
            <h3 className="mb-4 font-semibold">
              Project Team
            </h3>

            {overview.team.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No team members assigned yet.
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {overview.team.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-3 rounded-xl border p-3"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {member.fullName
                      .split(" ")
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join("")}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {member.fullName}
                    </p>

                    <p className="truncate text-xs text-muted-foreground">
                      {member.jobTitle ??
                        member.projectRole.replace(
                          /_/g,
                          " ",
                        )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </ProjectLayout>
  );
}
