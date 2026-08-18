"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Upload } from "lucide-react";

import { Button } from "@/shared/ui/button";

import { Input } from "@/shared/ui/input";

import { Label } from "@/shared/ui/label";

import { Textarea } from "@/shared/ui/textarea";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

import { cn, getErrorMessage } from "@/shared/utils";

import { procurementService } from "../service";

const CATEGORIES = [
  "ELECTRICAL",
  "MECHANICAL",
  "CIVIL",
  "ARCHITECTURAL",
  "STRUCTURAL",
  "PROCUREMENT",
  "CONTRACTS",
  "GENERAL",
];

type Mode = "single" | "excel";

type Props = {
  projectId: string;
  children: React.ReactNode;
};

export default function CreateProcurementRequestDialog({
  projectId,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [mode, setMode] =
    useState<Mode>("single");

  const [loading, setLoading] =
    useState(false);

  const [title, setTitle] = useState("");

  const [description, setDescription] =
    useState("");

  const [category, setCategory] = useState("");

  const [quantity, setQuantity] = useState("");

  const [unit, setUnit] = useState("");

  const [estimatedValue, setEstimatedValue] =
    useState("");

  const [neededByDate, setNeededByDate] =
    useState("");

  const [excelFile, setExcelFile] =
    useState<File | null>(null);

  const queryClient = useQueryClient();

  const router = useRouter();

  function resetState() {
    setMode("single");
    setTitle("");
    setDescription("");
    setCategory("");
    setQuantity("");
    setUnit("");
    setEstimatedValue("");
    setNeededByDate("");
    setExcelFile(null);
  }

  async function invalidateListing() {
    await queryClient.invalidateQueries({
      queryKey: [
        "procurement-requests",
        projectId,
      ],
    });

    await queryClient.invalidateQueries({
      queryKey: [
        "procurement-register",
        projectId,
      ],
    });
  }

  async function handleSubmitSingle() {
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }

    try {
      setLoading(true);

      await procurementService.createRequest(
        projectId,
        {
          title,
          description:
            description || undefined,
          category: category || undefined,
          quantity: quantity
            ? Number(quantity)
            : undefined,
          unit: unit || undefined,
          estimatedValue: estimatedValue
            ? Number(estimatedValue)
            : undefined,
          neededByDate: neededByDate
            ? new Date(
                neededByDate,
              ).toISOString()
            : undefined,
        },
      );

      await invalidateListing();

      toast.success(
        "Procurement request created",
      );

      resetState();
      setOpen(false);
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to create procurement request",
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitExcel() {
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }

    if (!excelFile) {
      toast.error(
        "Choose an Excel file with the material list",
      );
      return;
    }

    try {
      setLoading(true);

      const request =
        await procurementService.createRequest(
          projectId,
          {
            title,
            description:
              description || undefined,
            category: category || undefined,
            neededByDate: neededByDate
              ? new Date(
                  neededByDate,
                ).toISOString()
              : undefined,
          },
        );

      const importResult =
        await procurementService.importRequestItems(
          projectId,
          request.id,
          excelFile,
        );

      await invalidateListing();

      toast.success(
        `Request created with ${importResult.imported} item(s) loaded` +
          (importResult.skipped
            ? ` (${importResult.skipped} row(s) skipped)`
            : ""),
      );

      resetState();
      setOpen(false);

      // Take them straight to the request so they land exactly
      // where the imported items and the "Download PDF" button are.
      router.push(
        `/projects/${projectId}/procurement/requests/${request.id}`,
      );
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to create the request from this file",
        ),
      );
    } finally {
      setLoading(false);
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
            New Procurement Request
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1">
            <button
              type="button"
              onClick={() => setMode("single")}
              className={cn(
                "rounded-lg py-2 text-sm font-medium transition",
                mode === "single"
                  ? "bg-background shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Single Item
            </button>

            <button
              type="button"
              onClick={() => setMode("excel")}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition",
                mode === "excel"
                  ? "bg-background shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Upload className="h-3.5 w-3.5" />
              Import from Excel
            </button>
          </div>

          <div className="grid gap-2">
            <Label>
              {mode === "excel"
                ? "Request Title"
                : "Item / Title"}
            </Label>

            <Input
              value={title}
              onChange={(e) =>
                setTitle(e.target.value)
              }
              placeholder={
                mode === "excel"
                  ? "Materials for Lifting Station 25"
                  : "Rebar Grade 60 - 16mm"
              }
            />
          </div>

          <div className="grid gap-2">
            <Label>
              Description (optional)
            </Label>

            <Textarea
              value={description}
              onChange={(e) =>
                setDescription(
                  e.target.value,
                )
              }
              className="min-h-[80px]"
              placeholder="Specification, standard, intended use..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Category</Label>

              <Select
                value={category || undefined}
                onValueChange={setCategory}
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>

                <SelectContent>
                  {CATEGORIES.map((item) => (
                    <SelectItem
                      key={item}
                      value={item}
                    >
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>
                Needed By (optional)
              </Label>

              <Input
                type="date"
                value={neededByDate}
                onChange={(e) =>
                  setNeededByDate(
                    e.target.value,
                  )
                }
              />
            </div>
          </div>

          {mode === "single" ? (
            <div className="grid grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label>Quantity</Label>

                <Input
                  type="number"
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(
                      e.target.value,
                    )
                  }
                />
              </div>

              <div className="grid gap-2">
                <Label>Unit</Label>

                <Input
                  value={unit}
                  onChange={(e) =>
                    setUnit(e.target.value)
                  }
                  placeholder="ton, m³, pcs..."
                />
              </div>

              <div className="grid gap-2">
                <Label>
                  Est. Value (SAR)
                </Label>

                <Input
                  type="number"
                  value={estimatedValue}
                  onChange={(e) =>
                    setEstimatedValue(
                      e.target.value,
                    )
                  }
                />
              </div>
            </div>
          ) : (
            <div className="grid gap-2">
              <Label>Material List (Excel)</Label>

              <label className="flex min-h-[100px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 p-5 text-center transition hover:bg-muted/50">
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                  onChange={(e) =>
                    setExcelFile(
                      e.target.files?.[0] ||
                        null,
                    )
                  }
                />

                <Upload className="mb-2 h-6 w-6 text-muted-foreground" />

                <p className="text-sm font-medium">
                  {excelFile
                    ? excelFile.name
                    : "Upload Excel File"}
                </p>

                <p className="text-xs text-muted-foreground">
                  Columns: Description
                  (required), Item Number,
                  Unit, Quantity, Notes
                </p>
              </label>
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
              onClick={
                mode === "single"
                  ? handleSubmitSingle
                  : handleSubmitExcel
              }
              disabled={loading}
            >
              {loading
                ? "Creating..."
                : mode === "single"
                  ? "Create Request"
                  : "Create & Import Items"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
