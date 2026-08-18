"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Upload } from "lucide-react";

import { Button } from "@/shared/ui/button";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";

import { getErrorMessage } from "@/shared/utils";

import { procurementService } from "../service";

type ImportResult = {
  imported: number;
  skipped: number;
  detectedColumns: string[];
  skipReasons: string[];
};

type Props = {
  projectId: string;
  requestId: string;
  children: React.ReactNode;
};

export default function ImportRequestItemsDialog({
  projectId,
  requestId,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [uploading, setUploading] =
    useState(false);

  const [result, setResult] =
    useState<ImportResult | null>(null);

  const queryClient = useQueryClient();

  function resetState() {
    setSelectedFile(null);
    setResult(null);
  }

  async function handleImport() {
    if (!selectedFile) {
      toast.error(
        "Choose an Excel file to import",
      );
      return;
    }

    try {
      setUploading(true);
      setResult(null);

      const importResult =
        await procurementService.importRequestItems(
          projectId,
          requestId,
          selectedFile,
        );

      await queryClient.invalidateQueries({
        queryKey: [
          "procurement-request",
          projectId,
          requestId,
        ],
      });

      setResult(importResult);

      if (importResult.imported > 0) {
        toast.success(
          `Loaded ${importResult.imported} item(s) onto this request` +
            (importResult.skipped
              ? `, skipped ${importResult.skipped} row(s)`
              : ""),
        );
      }

      if (
        importResult.imported > 0 &&
        !importResult.skipped
      ) {
        resetState();
        setOpen(false);
      }
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to import the file",
        ),
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);

        if (!value) {
          resetState();
        }
      }}
    >
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>

      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            Import Items from Excel
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <p className="text-sm text-muted-foreground">
            The header row can be anywhere
            near the top of the file. Needed
            columns: Description / الوصف
            (required), plus optionally Item
            Number / رقم البند, Unit /
            الوحدة, Quantity / الكمية and
            Notes / ملاحظات. This becomes the
            item list on the request's
            generated PDF — re-importing
            replaces the whole list rather
            than adding to it, so the sheet
            stays the single source of truth.
          </p>

          <label className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 p-6 text-center transition hover:bg-muted/50">
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) =>
                setSelectedFile(
                  e.target.files?.[0] ||
                    null,
                )
              }
            />

            <Upload className="mb-3 h-8 w-8 text-muted-foreground" />

            <p className="font-medium">
              {selectedFile
                ? selectedFile.name
                : "Upload Excel File"}
            </p>

            <p className="text-sm text-muted-foreground">
              .xlsx, .xls or .csv
            </p>
          </label>

          {result && (
            <div
              className={`rounded-xl border p-3 text-sm ${
                result.imported > 0
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              <p className="font-medium">
                Loaded {result.imported}{" "}
                item(s)
                {result.skipped
                  ? `, skipped ${result.skipped} row(s)`
                  : ""}
              </p>

              {result.detectedColumns
                .length > 0 && (
                <p className="mt-2 text-xs opacity-80">
                  Columns we found in your
                  file:{" "}
                  {result.detectedColumns.join(
                    ", ",
                  )}
                </p>
              )}

              {result.skipReasons.length >
                0 && (
                <ul className="mt-2 list-inside list-disc space-y-0.5 text-xs opacity-80">
                  {result.skipReasons.map(
                    (reason, i) => (
                      <li key={i}>
                        {reason}
                      </li>
                    ),
                  )}
                </ul>
              )}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => {
                setOpen(false);
                resetState();
              }}
            >
              Cancel
            </Button>

            <Button
              onClick={handleImport}
              disabled={
                uploading || !selectedFile
              }
            >
              {uploading
                ? "Importing..."
                : "Import"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
