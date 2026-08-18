"use client";

import { useParams } from "next/navigation";

import ProjectLayout from "@/shared/layouts/ProjectLayout";

import ProjectControlsPage from "@/modules/project-controls/pages/ProjectControlsPage";

export default function ProjectControlsRoute() {
  const params = useParams<{ id: string }>();

  return (
    <ProjectLayout projectId={params.id}>
      <ProjectControlsPage
        projectId={params.id}
      />
    </ProjectLayout>
  );
}
