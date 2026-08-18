"use client";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";

import LoadingState from "@/shared/ui-states/LoadingState";

import { useProcurementRequests } from "../hooks";

import ProcurementRequestTable from "../components/ProcurementRequestTable";

import CreateProcurementRequestDialog from "../components/CreateProcurementRequestDialog";

type Props = {
  projectId: string;
};

export default function RequestsPage({
  projectId,
}: Props) {
  const {
    data: requests = [],
    isLoading,
  } = useProcurementRequests(projectId);

  return (
    <div className="content-spacing">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Every material and service request
          raised on this project.
        </p>

        <CreateProcurementRequestDialog
          projectId={projectId}
        >
          <Button className="h-11 rounded-xl px-5">
            <Plus className="mr-2 h-4 w-4" />
            New Request
          </Button>
        </CreateProcurementRequestDialog>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : (
        <ProcurementRequestTable
          projectId={projectId}
          requests={requests}
        />
      )}
    </div>
  );
}
