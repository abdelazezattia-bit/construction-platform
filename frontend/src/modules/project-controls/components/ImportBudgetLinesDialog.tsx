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

export default function ImportBudgetLinesDialog({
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
        await projectControlsService.importBudgetLines(
          projectId,
          selectedFile,
        );

      await queryClient.invalidateQueries({
        queryKey: [
          "budget-lines",
          projectId,
        ],
      });

      setResult(importResult);

      if (importResult.imported > 0) {
        toast.success(
          `Imported ${importResult.imported} expense(s)` +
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
            Import Expenses from Excel
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <p className="text-sm text-muted-foreground">
            The header row can be anywhere
            near the top of the file. Required
            columns: Classification / التصنيف
            (Direct, Indirect or Head Office —
            مباشر، غير مباشر، إدارة عليا),
            Description / الوصف and Budgeted
            Amount / القيمة المخططة — plus
            optionally Actual Amount /
            القيمة الفعلية. A{" "}
            <span className="font-medium">
              Direct
            </span>{" "}
            row also needs Location / الموقع
            العام, Category / التصنيف الفني
            (must match a category used in
            the Bill of Quantities), Item
            Number / رقم البند, and
            Sub-Location / الموقع الفرعي if
            the category is civil — exactly
            the same four fields used to find
            an item in the New Expense form.
            An{" "}
            <span className="font-medium">
              Indirect
            </span>{" "}
            row needs Indirect Category /
            تصنيف غير مباشر (e.g. Salaries &
            Wages), and a{" "}
            <span className="font-medium">
              Head Office
            </span>{" "}
            row needs Head Office Category /
            تصنيف الإدارة العليا. Every row
            that matches becomes a new expense
            — re-importing the same file will
            add it again, not update anything.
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
                {result.imported}{" "}
                expense(s)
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
                  None of your rows matched
                  — check the column names
                  and the classification /
                  category values against
                  the list above and try
                  again.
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
