"use client";

import { useParams } from "next/navigation";

import ProjectLayout from "@/shared/layouts/ProjectLayout";

import TasksPage from "@/modules/tasks/pages/TasksPage";

export default function TasksRoute() {
  const params = useParams<{ id: string }>();

  return (
    <ProjectLayout projectId={params.id}>
      <TasksPage projectId={params.id} />
    </ProjectLayout>
  );
}
