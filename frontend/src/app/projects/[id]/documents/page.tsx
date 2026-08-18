"use client";

import { useParams } from "next/navigation";

import ProjectLayout from "@/shared/layouts/ProjectLayout";

import ContractDocumentsPage from "@/modules/contract-documents/pages/ContractDocumentsPage";

export default function DocumentsRoute() {
  const params = useParams<{ id: string }>();

  return (
    <ProjectLayout projectId={params.id}>
      <ContractDocumentsPage
        projectId={params.id}
      />
    </ProjectLayout>
  );
}
