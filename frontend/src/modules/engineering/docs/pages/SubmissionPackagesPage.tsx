"use client";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";

import LoadingState from "@/shared/ui-states/LoadingState";

import { useSubmissionPackages } from "../hooks";

import CreateSubmissionPackageDialog from "../components/CreateSubmissionPackageDialog";

import SubmissionPackageTable from "../components/SubmissionPackageTable";

type Props = {
  projectId: string;
};

export default function SubmissionPackagesPage({
  projectId,
}: Props) {
  const {
    data: packages = [],
    isLoading,
  } = useSubmissionPackages(projectId);

  return (
    <div className="content-spacing">
      <div className="flex justify-end">
        <CreateSubmissionPackageDialog
          projectId={projectId}
        >
          <Button className="h-10 rounded-xl px-4">
            <Plus className="mr-2 h-4 w-4" />
            New Package
          </Button>
        </CreateSubmissionPackageDialog>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : (
        <SubmissionPackageTable
          projectId={projectId}
          packages={packages}
        />
      )}
    </div>
  );
}
