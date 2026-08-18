"use client";

import { useParams } from "next/navigation";

import ProjectLayout from "@/shared/layouts/ProjectLayout";

import TeamPage from "@/modules/projects/pages/TeamPage";

export default function TeamRoute() {
  const params = useParams<{ id: string }>();

  return (
    <ProjectLayout projectId={params.id}>
      <TeamPage projectId={params.id} />
    </ProjectLayout>
  );
}
