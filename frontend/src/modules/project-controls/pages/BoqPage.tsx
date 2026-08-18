"use client";

import { Plus, Upload } from "lucide-react";

import { Button } from "@/shared/ui/button";

import BoqTable from "../components/BoqTable";

import CreateBoqItemDialog from "../components/CreateBoqItemDialog";

import ImportBoqDialog from "../components/ImportBoqDialog";

type Props = {
  projectId: string;
};

export default function BoqPage({
  projectId,
}: Props) {
  return (
    <div className="content-spacing">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          The priced Bill of Quantities —
          the reference for direct costs and
          monthly productivity.
        </p>

        <div className="flex gap-2">
          <ImportBoqDialog
            projectId={projectId}
          >
            <Button
              variant="outline"
              className="h-10 rounded-xl px-4"
            >
              <Upload className="mr-2 h-4 w-4" />
              Import Excel
            </Button>
          </ImportBoqDialog>

          <CreateBoqItemDialog
            projectId={projectId}
          >
            <Button className="h-10 rounded-xl px-4">
              <Plus className="mr-2 h-4 w-4" />
              New Item
            </Button>
          </CreateBoqItemDialog>
        </div>
      </div>

      <BoqTable projectId={projectId} />
    </div>
  );
}
