"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Upload } from "lucide-react";

import { Button } from "@/shared/ui/button";

import { Label } from "@/shared/ui/label";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";

import { getErrorMessage } from "@/shared/utils";

import { contractDocumentsService } from "../services/contract-documents.service";

import { ContractDocument } from "../types/contract-documents.types";

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;

type Props = {
  projectId: string;
  document: ContractDocument;
  children: React.ReactNode;
};

export default function NewVersionDialog({
  projectId,
  document,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [file, setFile] =
    useState<File | null>(null);

  const queryClient = useQueryClient();

  async function handleSubmit() {
    if (!file) {
      toast.error(
        "Choose a PDF file first",
      );

      return;
    }

    if (file.type !== "application/pdf") {
      toast.error(
        "Only PDF files are allowed — please export or scan this document as a PDF first",
      );

      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast.error(
        "File is too large — the limit is 25MB",
      );

      return;
    }

    try {
      setLoading(true);

      await contractDocumentsService.uploadNewVersion(
        projectId,
        document.id,
        {
          title: document.title,
          type: document.type,
          file,
        },
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "contract-documents",
          projectId,
        ],
      });

      toast.success(
        "New version uploaded",
      );

      setFile(null);

      setOpen(false);
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to upload new version",
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>

      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            New Version — {document.title}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>
              This will be saved as v
              {document.version + 1}
            </Label>

            <label className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 p-6 text-center transition hover:bg-muted/50">
              <input
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) =>
                  setFile(
                    e.target.files?.[0] ||
                      null,
                  )
                }
              />

              <Upload className="mb-3 h-8 w-8 text-muted-foreground" />

              <p className="font-medium">
                {file
                  ? file.name
                  : "Click to upload PDF"}
              </p>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() =>
                setOpen(false)
              }
            >
              Cancel
            </Button>

            <Button
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading
                ? "Uploading..."
                : "Upload"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
