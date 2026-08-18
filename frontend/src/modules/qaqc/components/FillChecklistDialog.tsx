"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Badge } from "@/shared/ui/badge";

import { Button } from "@/shared/ui/button";

import { Input } from "@/shared/ui/input";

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

import { qaqcService } from "../services/qaqc.service";

import {
  ChecklistItem,
  ChecklistItemResult,
  QualityChecklist,
} from "../types/qaqc.types";

const RESULTS: ChecklistItemResult[] = [
  "PENDING",
  "PASS",
  "FAIL",
  "NOT_APPLICABLE",
];

const resultColors: Record<string, string> =
  {
    PENDING:
      "bg-zinc-100 text-zinc-700 border-zinc-200",
    PASS: "bg-emerald-100 text-emerald-700 border-emerald-200",
    FAIL: "bg-red-100 text-red-700 border-red-200",
    NOT_APPLICABLE:
      "bg-zinc-100 text-zinc-700 border-zinc-200",
  };

type Props = {
  projectId: string;
  checklist: QualityChecklist;
  children: React.ReactNode;
};

export default function FillChecklistDialog({
  projectId,
  checklist,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>

      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            {checklist.checklistNumber} —{" "}
            {checklist.title}
          </DialogTitle>
        </DialogHeader>

        <ChecklistForm
          key={String(open)}
          projectId={projectId}
          checklist={checklist}
          onClose={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function ChecklistForm({
  projectId,
  checklist,
  onClose,
}: {
  projectId: string;
  checklist: QualityChecklist;
  onClose: () => void;
}) {
  const [items, setItems] = useState<
    ChecklistItem[]
  >(checklist.items);

  const [loading, setLoading] =
    useState(false);

  const queryClient = useQueryClient();

  function updateItem(
    index: number,
    patch: Partial<ChecklistItem>,
  ) {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, ...patch }
          : item,
      ),
    );
  }

  async function handleSave(
    markCompleted: boolean,
  ) {
    try {
      setLoading(true);

      await qaqcService.updateChecklist(
        projectId,
        checklist.id,
        {
          items,
          status: markCompleted
            ? "COMPLETED"
            : "IN_PROGRESS",
        },
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "qaqc",
          "checklists",
          projectId,
        ],
      });

      toast.success(
        markCompleted
          ? "Checklist completed"
          : "Checklist saved",
      );

      onClose();
    } catch {
      toast.error(
        "Failed to save checklist",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-4 py-2">
      <div className="max-h-96 space-y-3 overflow-y-auto">
        {items.map((item, index) => (
          <div
            key={item.sequence}
            className="rounded-xl border p-3"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-sm font-medium">
                {item.sequence}.{" "}
                {item.description}
              </p>

              <Select
                value={item.result}
                onValueChange={(value) =>
                  updateItem(index, {
                    result:
                      value as ChecklistItemResult,
                  })
                }
              >
                <SelectTrigger className="h-8 w-[130px] shrink-0 rounded-lg">
                  <SelectValue>
                    <Badge
                      className={
                        resultColors[
                          item.result
                        ]
                      }
                    >
                      {item.result.replace(
                        /_/g,
                        " ",
                      )}
                    </Badge>
                  </SelectValue>
                </SelectTrigger>

                <SelectContent>
                  {RESULTS.map((result) => (
                    <SelectItem
                      key={result}
                      value={result}
                    >
                      {result.replace(
                        /_/g,
                        " ",
                      )}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Input
              value={item.remarks ?? ""}
              onChange={(e) =>
                updateItem(index, {
                  remarks: e.target.value,
                })
              }
              placeholder="Remarks (optional)"
              className="h-9 rounded-lg text-sm"
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          variant="outline"
          onClick={onClose}
        >
          Close
        </Button>

        <Button
          variant="outline"
          onClick={() => handleSave(false)}
          disabled={loading}
        >
          Save
        </Button>

        <Button
          onClick={() => handleSave(true)}
          disabled={loading}
        >
          {loading
            ? "Saving..."
            : "Mark Completed"}
        </Button>
      </div>
    </div>
  );
}
