"use client";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";

import LoadingState from "@/shared/ui-states/LoadingState";

import { useMethodStatements } from "../hooks";

import { engineeringDocsService } from "../service";

import { WorkflowStatus } from "../types";

import CreateMethodStatementDialog from "../components/CreateMethodStatementDialog";

import DocTable from "../components/DocTable";

type Props = {
  projectId: string;
};

export default function MethodStatementsPage({
  projectId,
}: Props) {
  const queryClient = useQueryClient();

  const {
    data: docs = [],
    isLoading,
  } = useMethodStatements(projectId);

  async function handleStatusChange(
    id: string,
    status: string,
  ) {
    try {
      await engineeringDocsService.updateMethodStatementStatus(
        projectId,
        id,
        status as WorkflowStatus,
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "method-statements",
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
        <CreateMethodStatementDialog
          projectId={projectId}
        >
          <Button className="h-10 rounded-xl px-4">
            <Plus className="mr-2 h-4 w-4" />
            New Method Statement
          </Button>
        </CreateMethodStatementDialog>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : (
        <DocTable
          projectId={projectId}
          endpoint="method-statements"
          docs={docs}
          emptyTitle="No Method Statements Yet"
          emptyDescription="Submit procedure documents for review before work starts on site."
          onStatusChange={
            handleStatusChange
          }
        />
      )}
    </div>
  );
}
