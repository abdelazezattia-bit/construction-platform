"use client";

import { useParams } from "next/navigation";

import ProjectLayout from "@/shared/layouts/ProjectLayout";

import EngineeringPage from "@/modules/engineering/EngineeringPage";

export default function EngineeringRoute() {
  const params = useParams<{ id: string }>();

  return (
    <ProjectLayout projectId={params.id}>
      <EngineeringPage
        projectId={params.id}
      />
    </ProjectLayout>
  );
}
