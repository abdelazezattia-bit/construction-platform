"use client";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";

import LoadingState from "@/shared/ui-states/LoadingState";

import { usePunchItems } from "../hooks/useQaqc";

import PunchListTable from "../components/PunchListTable";

import CreatePunchItemDialog from "../components/CreatePunchItemDialog";

type Props = {
  projectId: string;
};

export default function PunchListPage({
  projectId,
}: Props) {
  const {
    data: items = [],
    isLoading,
  } = usePunchItems(projectId);

  return (
    <div className="content-spacing">
      <div className="flex justify-end">
        <CreatePunchItemDialog
          projectId={projectId}
        >
          <Button className="h-10 rounded-xl px-4">
            <Plus className="mr-2 h-4 w-4" />
            New Punch Item
          </Button>
        </CreatePunchItemDialog>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : (
        <PunchListTable
          projectId={projectId}
          items={items}
        />
      )}
    </div>
  );
}
