"use client";

import { useParams } from "next/navigation";

import ProjectLayout from "@/shared/layouts/ProjectLayout";

import RequestDetailPage from "@/modules/procurement/pages/RequestDetailPage";

export default function ProcurementRequestRoute() {
  const params = useParams<{
    id: string;
    requestId: string;
  }>();

  return (
    <ProjectLayout projectId={params.id}>
      <RequestDetailPage
        projectId={params.id}
        requestId={params.requestId}
      />
    </ProjectLayout>
  );
}
