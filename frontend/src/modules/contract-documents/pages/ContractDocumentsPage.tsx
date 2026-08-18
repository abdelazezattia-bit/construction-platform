"use client";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";

import DocumentTable from "../components/DocumentTable";

import UploadDocumentDialog from "../components/UploadDocumentDialog";

type Props = {
  projectId: string;
};

export default function ContractDocumentsPage({
  projectId,
}: Props) {
  return (
    <div className="content-spacing">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1>Contract Documents</h1>

          <p className="text-muted-foreground">
            Contracts, shop drawings,
            submittals and reports
          </p>
        </div>

        <UploadDocumentDialog
          projectId={projectId}
        >
          <Button className="h-11 rounded-xl px-5">
            <Plus className="mr-2 h-4 w-4" />
            Upload Document
          </Button>
        </UploadDocumentDialog>
      </div>

      <DocumentTable projectId={projectId} />
    </div>
  );
}
