"use client";

import { useParams } from "next/navigation";

import ProjectLayout from "@/shared/layouts/ProjectLayout";

import TaskDetailPage from "@/modules/tasks/pages/TaskDetailPage";

export default function TaskDetailRoute() {
  const params = useParams<{
    id: string;
    taskId: string;
  }>();

  return (
    <ProjectLayout projectId={params.id}>
      <TaskDetailPage
        projectId={params.id}
        taskId={params.taskId}
      />
    </ProjectLayout>
  );
}
