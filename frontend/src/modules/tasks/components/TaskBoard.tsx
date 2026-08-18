"use client";

import { useMemo, useState } from "react";

import Link from "next/link";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Badge } from "@/shared/ui/badge";

import { Button } from "@/shared/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

import LoadingState from "@/shared/ui-states/LoadingState";

import EmptyState from "@/shared/ui-states/EmptyState";

import { formatDate } from "@/shared/utils";

import { useUsers } from "@/modules/users/hooks/useUsers";

import { tasksService } from "../services/tasks.service";

import { useProjectTasks } from "../hooks/useTasks";

import {
  Task,
  TaskDepartment,
  TaskPriority,
  TaskStatus,
} from "../types/tasks.types";

const PRIORITIES: TaskPriority[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
];

const DEPARTMENTS: TaskDepartment[] = [
  "SITE",
  "TECHNICAL_OFFICE",
  "PROCUREMENT",
  "CONTRACTS",
  "COST_CONTROL",
  "PLANNING",
  "ESTIMATION",
  "QA_QC",
  "HSE",
  "FINANCE",
  "HR",
  "IT",
  "GENERAL",
];

const COLUMNS: {
  status: TaskStatus;
  label: string;
}[] = [
  { status: "OPEN", label: "Open" },
  {
    status: "IN_PROGRESS",
    label: "In Progress",
  },
  { status: "BLOCKED", label: "Blocked" },
  {
    status: "COMPLETED",
    label: "Completed",
  },
];

const priorityColors: Record<
  string,
  string
> = {
  LOW: "bg-zinc-100 text-zinc-700 border-zinc-200",
  MEDIUM:
    "bg-blue-100 text-blue-700 border-blue-200",
  HIGH: "bg-amber-100 text-amber-700 border-amber-200",
  URGENT:
    "bg-red-100 text-red-700 border-red-200",
};

const STATUS_OPTIONS: TaskStatus[] = [
  "OPEN",
  "IN_PROGRESS",
  "BLOCKED",
  "COMPLETED",
  "CANCELLED",
  "ON_HOLD",
];

type Props = {
  projectId: string;
};

function TaskCard({
  task,
  projectId,
}: {
  task: Task;
  projectId: string;
}) {
  const queryClient = useQueryClient();

  async function handleStatusChange(
    status: string,
  ) {
    try {
      await tasksService.updateStatus(
        task.id,
        status as TaskStatus,
      );

      await queryClient.invalidateQueries({
        queryKey: ["tasks", projectId],
      });

      await queryClient.invalidateQueries({
        queryKey: [
          "project",
          projectId,
          "dashboard",
        ],
      });

      toast.success("Task status updated");
    } catch {
      toast.error(
        "Failed to update task status",
      );
    }
  }

  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== "COMPLETED";

  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <Link
        href={`/projects/${projectId}/tasks/${task.id}`}
        className="flex items-start justify-between gap-2 hover:underline"
      >
        <p className="font-medium">
          {task.title}
        </p>

        <Badge
          className={
            priorityColors[task.priority]
          }
        >
          {task.priority}
        </Badge>
      </Link>

      {task.description && (
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
          {task.description}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {task.assignedTo?.fullName ??
            "Unassigned"}
        </span>

        {task.dueDate && (
          <span
            className={
              isOverdue
                ? "font-semibold text-red-600"
                : ""
            }
          >
            {formatDate(task.dueDate)}
          </span>
        )}
      </div>

      <div className="mt-3">
        <Select
          value={task.status}
          onValueChange={
            handleStatusChange
          }
        >
          <SelectTrigger className="h-9 rounded-lg text-xs">
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            {STATUS_OPTIONS.map(
              (status) => (
                <SelectItem
                  key={status}
                  value={status}
                >
                  {status.replace(
                    /_/g,
                    " ",
                  )}
                </SelectItem>
              ),
            )}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

const ALL = "ALL";

export default function TaskBoard({
  projectId,
}: Props) {
  const {
    data: tasks = [],
    isLoading,
  } = useProjectTasks(projectId);

  const { data: users = [] } = useUsers();

  const [assigneeFilter, setAssigneeFilter] =
    useState(ALL);

  const [priorityFilter, setPriorityFilter] =
    useState(ALL);

  const [
    departmentFilter,
    setDepartmentFilter,
  ] = useState(ALL);

  const [overdueOnly, setOverdueOnly] =
    useState(false);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (
        assigneeFilter !== ALL &&
        task.assignedToId !== assigneeFilter
      ) {
        return false;
      }

      if (
        priorityFilter !== ALL &&
        task.priority !== priorityFilter
      ) {
        return false;
      }

      if (
        departmentFilter !== ALL &&
        task.department !== departmentFilter
      ) {
        return false;
      }

      if (overdueOnly) {
        const isOverdue =
          task.dueDate &&
          new Date(task.dueDate) <
            new Date() &&
          task.status !== "COMPLETED";

        if (!isOverdue) {
          return false;
        }
      }

      return true;
    });
  }, [
    tasks,
    assigneeFilter,
    priorityFilter,
    departmentFilter,
    overdueOnly,
  ]);

  const hasActiveFilters =
    assigneeFilter !== ALL ||
    priorityFilter !== ALL ||
    departmentFilter !== ALL ||
    overdueOnly;

  if (isLoading) {
    return <LoadingState />;
  }

  if (!tasks.length) {
    return (
      <EmptyState
        title="No Tasks Yet"
        description="Create the first task to start tracking work on this project."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select
          value={assigneeFilter}
          onValueChange={setAssigneeFilter}
        >
          <SelectTrigger className="h-9 w-[170px] rounded-lg text-xs">
            <SelectValue placeholder="Assignee" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value={ALL}>
              All Assignees
            </SelectItem>

            {users.map((user) => (
              <SelectItem
                key={user.id}
                value={user.id}
              >
                {user.fullName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={priorityFilter}
          onValueChange={setPriorityFilter}
        >
          <SelectTrigger className="h-9 w-[140px] rounded-lg text-xs">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value={ALL}>
              All Priorities
            </SelectItem>

            {PRIORITIES.map((item) => (
              <SelectItem
                key={item}
                value={item}
              >
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={departmentFilter}
          onValueChange={
            setDepartmentFilter
          }
        >
          <SelectTrigger className="h-9 w-[170px] rounded-lg text-xs">
            <SelectValue placeholder="Department" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value={ALL}>
              All Departments
            </SelectItem>

            {DEPARTMENTS.map((item) => (
              <SelectItem
                key={item}
                value={item}
              >
                {item.replace(/_/g, " ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          type="button"
          size="sm"
          variant={
            overdueOnly
              ? "default"
              : "outline"
          }
          className="h-9 rounded-lg text-xs"
          onClick={() =>
            setOverdueOnly((prev) => !prev)
          }
        >
          Overdue Only
        </Button>

        {hasActiveFilters && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-9 rounded-lg text-xs text-muted-foreground"
            onClick={() => {
              setAssigneeFilter(ALL);
              setPriorityFilter(ALL);
              setDepartmentFilter(ALL);
              setOverdueOnly(false);
            }}
          >
            Clear Filters
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((column) => {
          const columnTasks =
            filteredTasks.filter(
              (task) =>
                task.status ===
                column.status,
            );

        return (
          <div
            key={column.status}
            className="dashboard-card space-y-3 p-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">
                {column.label}
              </h3>

              <Badge variant="secondary">
                {columnTasks.length}
              </Badge>
            </div>

            <div className="space-y-3">
              {columnTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  projectId={projectId}
                />
              ))}

              {!columnTasks.length && (
                <p className="text-sm text-muted-foreground">
                  No tasks
                </p>
              )}
            </div>
          </div>
        );
        })}
      </div>

      {filteredTasks.length === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No tasks match the selected filters.
        </p>
      )}
    </div>
  );
}
