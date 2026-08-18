"use client";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";

import LoadingState from "@/shared/ui-states/LoadingState";

import { useNcrs } from "../hooks/useQaqc";

import NcrTable from "../components/NcrTable";

import CreateNcrDialog from "../components/CreateNcrDialog";

type Props = {
  projectId: string;
};

export default function NcrPage({
  projectId,
}: Props) {
  const {
    data: ncrs = [],
    isLoading,
  } = useNcrs(projectId);

  return (
    <div className="content-spacing">
      <div className="flex justify-end">
        <CreateNcrDialog
          projectId={projectId}
        >
          <Button className="h-10 rounded-xl px-4">
            <Plus className="mr-2 h-4 w-4" />
            Raise NCR
          </Button>
        </CreateNcrDialog>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : (
        <NcrTable
          projectId={projectId}
          ncrs={ncrs}
        />
      )}
    </div>
  );
}
