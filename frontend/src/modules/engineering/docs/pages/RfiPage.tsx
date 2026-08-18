"use client";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";

import LoadingState from "@/shared/ui-states/LoadingState";

import { useRfis } from "../hooks";

import CreateRfiDialog from "../components/CreateRfiDialog";

import RfiTable from "../components/RfiTable";

type Props = {
  projectId: string;
};

export default function RfiPage({
  projectId,
}: Props) {
  const { data: rfis = [], isLoading } =
    useRfis(projectId);

  return (
    <div className="content-spacing">
      <div className="flex justify-end">
        <CreateRfiDialog
          projectId={projectId}
        >
          <Button className="h-10 rounded-xl px-4">
            <Plus className="mr-2 h-4 w-4" />
            New RFI
          </Button>
        </CreateRfiDialog>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : (
        <RfiTable
          projectId={projectId}
          rfis={rfis}
        />
      )}
    </div>
  );
}
