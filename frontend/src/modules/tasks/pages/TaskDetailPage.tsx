"use client";

import { useState } from "react";

import Link from "next/link";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { ArrowLeft, Download, Paperclip, Upload } from "lucide-react";

import { Badge } from "@/shared/ui/badge";

import { Button } from "@/shared/ui/button";

import { Textarea } from "@/shared/ui/textarea";

import LoadingState from "@/shared/ui-states/LoadingState";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

import {
  formatDate,
  formatRelativeTime,
  getApiOrigin,
} from "@/shared/utils";

import { tasksService } from "../services/tasks.service";

import {
  useProjectTasks,
  useTaskAttachments,
  useTaskComments,
} from "../hooks/useTasks";

import { TaskStatus } from "../types/tasks.types";

const STATUS_OPTIONS: TaskStatus[] = [
  "OPEN",
  "IN_PROGRESS",
  "BLOCKED",
  "COMPLETED",
  "CANCELLED",
  "ON_HOLD",
];

const priorityColors: Record<string, string> = {
  LOW: "bg-zinc-100 text-zinc-700 border-zinc-200",
  MEDIUM:
    "bg-blue-100 text-blue-700 border-blue-200",
  HIGH: "bg-amber-100 text-amber-700 border-amber-200",
  URGENT: "bg-red-100 text-red-700 border-red-200",
};

type Props = {
  projectId: string;
  taskId: string;
};

export default function TaskDetailPage({
  projectId,
  taskId,
}: Props) {
  const queryClient = useQueryClient();

  const [comment, setComment] = useState("");

  const [posting, setPosting] =
    useState(false);

  const [uploading, setUploading] =
    useState(false);

  const {
    data: tasks = [],
    isLoading: tasksLoading,
  } = useProjectTasks(projectId);

  const {
    data: comments = [],
    isLoading: commentsLoading,
  } = useTaskComments(taskId);

  const {
    data: attachments = [],
    isLoading: attachmentsLoading,
  } = useTaskAttachments(taskId);

  const task = tasks.find(
    (item) => item.id === taskId,
  );

  async function handleUpload(
    file: File | undefined,
  ) {
    if (!file) return;

    try {
      setUploading(true);

      await tasksService.uploadAttachment(
        taskId,
        file,
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "task-attachments",
          taskId,
        ],
      });

      toast.success("File uploaded");
    } catch {
      toast.error(
        "Failed to upload file",
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleStatusChange(
    status: string,
  ) {
    try {
      await tasksService.updateStatus(
        taskId,
        status as TaskStatus,
      );

      await queryClient.invalidateQueries({
        queryKey: ["tasks", projectId],
      });

      toast.success("Status updated");
    } catch {
      toast.error(
        "Failed to update status",
      );
    }
  }

  async function handleAddComment() {
    if (!comment.trim()) return;

    try {
      setPosting(true);

      await tasksService.addComment(
        taskId,
        comment,
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "task-comments",
          taskId,
        ],
      });

      setComment("");
    } catch {
      toast.error(
        "Failed to add comment",
      );
    } finally {
      setPosting(false);
    }
  }

  if (tasksLoading) {
    return <LoadingState />;
  }

  if (!task) {
    return (
      <div className="dashboard-card p-6">
        Task not found.
      </div>
    );
  }

  return (
    <div className="content-spacing">
      <Link
        href={`/projects/${projectId}/tasks`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Tasks
      </Link>

      <div className="dashboard-card p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-xl">
              {task.title}
            </h1>

            {task.description && (
              <p className="mt-2 text-sm text-muted-foreground">
                {task.description}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Badge
                className={
                  priorityColors[
                    task.priority
                  ]
                }
              >
                {task.priority}
              </Badge>

              <span>
                {task.department.replace(
                  /_/g,
                  " ",
                )}
              </span>

              {task.dueDate && (
                <span>
                  Due{" "}
                  {formatDate(
                    task.dueDate,
                  )}
                </span>
              )}

              <span>
                Assigned to{" "}
                {task.assignedTo
                  ?.fullName ??
                  "Unassigned"}
              </span>
            </div>
          </div>

          <Select
            value={task.status}
            onValueChange={
              handleStatusChange
            }
          >
            <SelectTrigger className="h-10 w-[170px] rounded-xl">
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

      <div className="dashboard-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold">
            Attachments
          </h3>

          <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm hover:bg-muted/50">
            <input
              type="file"
              className="hidden"
              disabled={uploading}
              onChange={(e) =>
                handleUpload(
                  e.target.files?.[0],
                )
              }
            />
            <Upload className="h-3.5 w-3.5" />
            {uploading
              ? "Uploading..."
              : "Upload File"}
          </label>
        </div>

        {attachmentsLoading && (
          <LoadingState />
        )}

        {!attachmentsLoading &&
          !attachments.length && (
            <p className="text-sm text-muted-foreground">
              No files attached yet.
            </p>
          )}

        {!attachmentsLoading &&
          attachments.length > 0 && (
            <div className="space-y-2">
              {attachments.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between gap-3 rounded-xl border p-3"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Paperclip className="h-4 w-4 shrink-0 text-muted-foreground" />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {file.fileName}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {file.uploadedBy
                          ?.fullName ??
                          "—"}{" "}
                        ·{" "}
                        {formatRelativeTime(
                          file.createdAt,
                        )}
                      </p>
                    </div>
                  </div>

                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 shrink-0"
                    asChild
                  >
                    <a
                      href={`${getApiOrigin()}/${file.filePath.replaceAll("\\", "/")}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Download className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
              ))}
            </div>
          )}
      </div>

      <div className="dashboard-card p-6">
        <h3 className="mb-4 font-semibold">
          Comments
        </h3>

        {commentsLoading && (
          <LoadingState />
        )}

        {!commentsLoading &&
          !comments.length && (
            <p className="text-sm text-muted-foreground">
              No comments yet.
            </p>
          )}

        <div className="space-y-4">
          {comments.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-3 border-b pb-3 last:border-0 last:pb-0"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {(
                  item.user?.fullName ??
                  "?"
                )
                  .split(" ")
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join("")}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">
                    {item.user
                      ?.fullName ??
                      "Unknown"}
                  </span>

                  <span className="text-xs text-muted-foreground">
                    {formatRelativeTime(
                      item.createdAt,
                    )}
                  </span>
                </div>

                <p className="mt-1 text-sm">
                  {item.content}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex gap-2">
          <Textarea
            value={comment}
            onChange={(e) =>
              setComment(e.target.value)
            }
            placeholder="Add a comment..."
            className="min-h-[44px]"
          />

          <Button
            onClick={handleAddComment}
            disabled={
              posting || !comment.trim()
            }
          >
            {posting
              ? "Posting..."
              : "Post"}
          </Button>
        </div>
      </div>
    </div>
  );
}
