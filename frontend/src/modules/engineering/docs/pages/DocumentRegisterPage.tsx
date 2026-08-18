"use client";

import LoadingState from "@/shared/ui-states/LoadingState";

import { useDocumentRegister } from "../hooks";

import DocumentRegisterTable from "../components/DocumentRegisterTable";

type Props = {
  projectId: string;
};

export default function DocumentRegisterPage({
  projectId,
}: Props) {
  const {
    data: entries = [],
    isLoading,
  } = useDocumentRegister(projectId);

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <DocumentRegisterTable
      entries={entries}
    />
  );
}
