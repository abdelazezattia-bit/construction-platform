"use client";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";

import LoadingState from "@/shared/ui-states/LoadingState";

import { useItps } from "../hooks/useQaqc";

import ItpTable from "../components/ItpTable";

import CreateItpDialog from "../components/CreateItpDialog";

type Props = {
  projectId: string;
};

export default function ItpPage({
  projectId,
}: Props) {
  const {
    data: itps = [],
    isLoading,
  } = useItps(projectId);

  return (
    <div className="content-spacing">
      <div className="flex justify-end">
        <CreateItpDialog
          projectId={projectId}
        >
          <Button className="h-10 rounded-xl px-4">
            <Plus className="mr-2 h-4 w-4" />
            New ITP
          </Button>
        </CreateItpDialog>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : (
        <ItpTable
          projectId={projectId}
          itps={itps}
        />
      )}
    </div>
  );
}
