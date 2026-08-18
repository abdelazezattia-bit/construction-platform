"use client";

import { useParams } from "next/navigation";

import ProjectLayout from "@/shared/layouts/ProjectLayout";

import QaqcPage from "@/modules/qaqc/pages/QaqcPage";

export default function QaQcRoute() {
  const params = useParams<{ id: string }>();

  return (
    <ProjectLayout projectId={params.id}>
      <QaqcPage projectId={params.id} />
    </ProjectLayout>
  );
}
