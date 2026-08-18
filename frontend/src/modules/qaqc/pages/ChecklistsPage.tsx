"use client";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";

import LoadingState from "@/shared/ui-states/LoadingState";

import { useChecklists } from "../hooks/useQaqc";

import ChecklistTable from "../components/ChecklistTable";

import CreateChecklistDialog from "../components/CreateChecklistDialog";

type Props = {
  projectId: string;
};

export default function ChecklistsPage({
  projectId,
}: Props) {
  const {
    data: checklists = [],
    isLoading,
  } = useChecklists(projectId);

  return (
    <div className="content-spacing">
      <div className="flex justify-end">
        <CreateChecklistDialog
          projectId={projectId}
        >
          <Button className="h-10 rounded-xl px-4">
            <Plus className="mr-2 h-4 w-4" />
            New Checklist
          </Button>
        </CreateChecklistDialog>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : (
        <ChecklistTable
          projectId={projectId}
          checklists={checklists}
        />
      )}
    </div>
  );
}
