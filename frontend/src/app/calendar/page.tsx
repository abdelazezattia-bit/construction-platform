"use client";

import Link from "next/link";

import DashboardLayout from "@/shared/layouts/DashboardLayout";

import { Badge } from "@/shared/ui/badge";

import LoadingState from "@/shared/ui-states/LoadingState";

import EmptyState from "@/shared/ui-states/EmptyState";

import { formatDate } from "@/shared/utils";

import { useMyTasks } from "@/modules/tasks/hooks/useTasks";

const priorityColors: Record<string, string> = {
  LOW: "bg-zinc-100 text-zinc-700 border-zinc-200",
  MEDIUM:
    "bg-blue-100 text-blue-700 border-blue-200",
  HIGH: "bg-amber-100 text-amber-700 border-amber-200",
  URGENT: "bg-red-100 text-red-700 border-red-200",
};

export default function CalendarRoute() {
  const { data: tasks = [], isLoading } =
    useMyTasks();

  const upcoming = tasks
    .filter(
      (task) =>
        task.dueDate &&
        task.status !== "COMPLETED" &&
        task.status !== "CANCELLED",
    )
    .sort(
      (a, b) =>
        new Date(a.dueDate!).getTime() -
        new Date(b.dueDate!).getTime(),
    );

  return (
    <DashboardLayout>
      <div className="content-spacing">
        <div>
          <h1>Calendar</h1>

          <p className="text-muted-foreground">
            Your upcoming deadlines across
            all projects
          </p>
        </div>

        {isLoading && <LoadingState />}

        {!isLoading && !upcoming.length && (
          <EmptyState
            title="No Upcoming Deadlines"
            description="Tasks assigned to you with a due date will appear here."
          />
        )}

        {!isLoading &&
          upcoming.length > 0 && (
            <div className="dashboard-card divide-y">
              {upcoming.map((task) => {
                const isOverdue =
                  new Date(
                    task.dueDate!,
                  ) < new Date();

                return (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 p-4"
                  >
                    <div className="min-w-0">
                      <p className="font-medium">
                        {task.title}
                      </p>

                      {task.project && (
                        <Link
                          href={`/projects/${task.project.id}`}
                          className="text-xs text-muted-foreground hover:underline"
                        >
                          {
                            task.project
                              .name
                          }
                        </Link>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`text-sm ${
                          isOverdue
                            ? "font-semibold text-red-600"
                            : "text-muted-foreground"
                        }`}
                      >
                        {formatDate(
                          task.dueDate!,
                        )}
                      </span>

                      <Badge
                        className={
                          priorityColors[
                            task.priority
                          ]
                        }
                      >
                        {task.priority}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
      </div>
    </DashboardLayout>
  );
}
