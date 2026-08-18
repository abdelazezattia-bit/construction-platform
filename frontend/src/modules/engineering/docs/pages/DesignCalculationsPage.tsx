"use client";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";

import LoadingState from "@/shared/ui-states/LoadingState";

import { useDesignCalculations } from "../hooks";

import { engineeringDocsService } from "../service";

import { WorkflowStatus } from "../types";

import CreateDesignCalculationDialog from "../components/CreateDesignCalculationDialog";

import DocTable from "../components/DocTable";

type Props = {
  projectId: string;
};

export default function DesignCalculationsPage({
  projectId,
}: Props) {
  const queryClient = useQueryClient();

  const {
    data: docs = [],
    isLoading,
  } = useDesignCalculations(projectId);

  async function handleStatusChange(
    id: string,
    status: string,
  ) {
    try {
      await engineeringDocsService.updateDesignCalculationStatus(
        projectId,
        id,
        status as WorkflowStatus,
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "design-calculations",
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
        <CreateDesignCalculationDialog
          projectId={projectId}
        >
          <Button className="h-10 rounded-xl px-4">
            <Plus className="mr-2 h-4 w-4" />
            New Calculation
          </Button>
        </CreateDesignCalculationDialog>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : (
        <DocTable
          projectId={projectId}
          endpoint="design-calculations"
          docs={docs}
          emptyTitle="No Design Calculations Yet"
          emptyDescription="Upload calculation sheets for structural, mechanical or electrical design review."
          extraColumn={{
            label: "Discipline",
            render: (doc) =>
              doc.discipline ?? "",
          }}
          onStatusChange={
            handleStatusChange
          }
        />
      )}
    </div>
  );
}
