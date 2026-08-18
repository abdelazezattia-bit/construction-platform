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

import { projectControlsService } from "../services/project-controls.service";

type ImportResult = {
  imported: number;
  skipped: number;
  detectedColumns: string[];
  skipReasons: string[];
};

type Props = {
  projectId: string;
  children: React.ReactNode;
};

export default function ImportBoqDialog({
  projectId,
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
        await projectControlsService.importBoq(
          projectId,
          selectedFile,
        );

      await queryClient.invalidateQueries({
        queryKey: ["boq-items", projectId],
      });

      setResult(importResult);

      if (importResult.imported > 0) {
        toast.success(
          `Imported ${importResult.imported} item(s)` +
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
            Import BOQ from Excel
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <p className="text-sm text-muted-foreground">
            The header row can be anywhere
            near the top of the file — title
            or logo rows above it are fine.
            Recognized headers (English or
            Arabic): item number / رقم
            البند, description / وصف
            الأعمال, unit / الوحدة,
            quantity / الكمية, unit price /
            السعر الافرادي, optionally
            executed quantity / الكمية
            المنفذة, location / الموقع
            العام (station — the same item
            number can repeat once per
            location), sub-location / الموقع
            الفرعي (a finer subdivision
            within the station, e.g. a valve
            chamber), and category /
            التصنيف. Rows with a description
            but no number, quantity or price
            are kept as section headers
            rather than skipped. An existing
            item with the same number,
            location and sub-location is
            updated, not duplicated.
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
                Imported{" "}
                {result.imported} item(s)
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

              {result.imported === 0 && (
                <p className="mt-2 text-xs opacity-80">
                  None of your columns
                  matched a recognized name
                  — rename the header row to
                  something like &quot;Item
                  Number&quot;,
                  &quot;Description&quot;,
                  &quot;Unit&quot;,
                  &quot;Contract
                  Quantity&quot; and
                  &quot;Unit Price&quot; (or
                  the Arabic equivalents)
                  and try again.
                </p>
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
