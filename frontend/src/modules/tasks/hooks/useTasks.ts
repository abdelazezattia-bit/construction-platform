"use client";

import { useQuery } from "@tanstack/react-query";

import { tasksService } from "../services/tasks.service";

export function useProjectTasks(
  projectId: string,
) {
  return useQuery({
    queryKey: ["tasks", projectId],

    queryFn: () =>
      tasksService.getProjectTasks(
        projectId,
      ),

    enabled: !!projectId,
  });
}

export function useMyTasks() {
  return useQuery({
    queryKey: ["my-tasks"],

    queryFn: () => tasksService.getMyTasks(),
  });
}

export function useTaskComments(
  taskId: string,
) {
  return useQuery({
    queryKey: ["task-comments", taskId],

    queryFn: () =>
      tasksService.getComments(taskId),

    enabled: !!taskId,
  });
}

export function useTaskAttachments(
  taskId: string,
) {
  return useQuery({
    queryKey: ["task-attachments", taskId],

    queryFn: () =>
      tasksService.getAttachments(taskId),

    enabled: !!taskId,
  });
}
