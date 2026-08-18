"use client";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";

import LoadingState from "@/shared/ui-states/LoadingState";

import { useMaterialSubmittals } from "../hooks";

import { engineeringDocsService } from "../service";

import { WorkflowStatus } from "../types";

import CreateMaterialSubmittalDialog from "../components/CreateMaterialSubmittalDialog";

import DocTable from "../components/DocTable";

type Props = {
  projectId: string;
};

export default function MaterialSubmittalsPage({
  projectId,
}: Props) {
  const queryClient = useQueryClient();

  const {
    data: docs = [],
    isLoading,
  } = useMaterialSubmittals(projectId);

  async function handleStatusChange(
    id: string,
    status: string,
  ) {
    try {
      await engineeringDocsService.updateMaterialSubmittalStatus(
        projectId,
        id,
        status as WorkflowStatus,
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "material-submittals",
          projectId,
        ],
      });

      toast.success("Status updated");
    } catch {
      toast.error(
        "Failed to update status",
      );
    }
  }

  return (
    <div className="content-spacing">
      <div className="flex justify-end">
        <CreateMaterialSubmittalDialog
          projectId={projectId}
        >
          <Button className="h-10 rounded-xl px-4">
            <Plus className="mr-2 h-4 w-4" />
            New Material Submittal
          </Button>
        </CreateMaterialSubmittalDialog>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : (
        <DocTable
          projectId={projectId}
          endpoint="material-submittals"
          docs={docs}
          emptyTitle="No Material Submittals Yet"
          emptyDescription="Submit product datasheets and samples for approval before procurement."
          extraColumn={{
            label: "Manufacturer",
            render: (doc) =>
              doc.manufacturer ?? "",
          }}
          onStatusChange={
            handleStatusChange
          }
        />
      )}
    </div>
  );
}
