"use client";

import LoadingState from "@/shared/ui-states/LoadingState";

import { useQaqcRegister } from "../hooks/useQaqc";

import QaqcRegisterTable from "../components/QaqcRegisterTable";

type Props = {
  projectId: string;
};

export default function RegisterPage({
  projectId,
}: Props) {
  const {
    data: entries = [],
    isLoading,
  } = useQaqcRegister(projectId);

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <QaqcRegisterTable entries={entries} />
  );
}
