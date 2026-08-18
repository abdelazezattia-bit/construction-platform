"use client";

import LoadingState from "@/shared/ui-states/LoadingState";

import { useProcurementRegister } from "../hooks";

import ProcurementRegisterTable from "../components/ProcurementRegisterTable";

type Props = {
  projectId: string;
};

export default function RegisterPage({
  projectId,
}: Props) {
  const {
    data: entries = [],
    isLoading,
  } = useProcurementRegister(projectId);

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <ProcurementRegisterTable
      projectId={projectId}
      entries={entries}
    />
  );
}
