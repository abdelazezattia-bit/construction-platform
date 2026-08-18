"use client";

import { useParams } from "next/navigation";

import ProjectLayout from "@/shared/layouts/ProjectLayout";

import ProcurementPage from "@/modules/procurement/ProcurementPage";

export default function ProcurementRoute() {
  const params = useParams<{ id: string }>();

  return (
    <ProjectLayout projectId={params.id}>
      <ProcurementPage
        projectId={params.id}
      />
    </ProjectLayout>
  );
}
