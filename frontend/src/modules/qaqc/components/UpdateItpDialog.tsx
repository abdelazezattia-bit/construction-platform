"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Badge } from "@/shared/ui/badge";

import { Button } from "@/shared/ui/button";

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
  InspectionPoint,
  InspectionPointStatus,
  InspectionTestPlan,
} from "../types/qaqc.types";

const POINT_TYPE_LABELS: Record<
  string,
  string
> = {
  HOLD_POINT: "Hold Point",
  WITNESS_POINT: "Witness Point",
  REVIEW: "Review",
  SURVEILLANCE: "Surveillance",
};

const RESULTS: InspectionPointStatus[] = [
  "PENDING",
  "PASSED",
  "FAILED",
  "NOT_APPLICABLE",
];

const resultColors: Record<string, string> =
  {
    PENDING:
      "bg-zinc-100 text-zinc-700 border-zinc-200",
    PASSED:
      "bg-emerald-100 text-emerald-700 border-emerald-200",
    FAILED:
      "bg-red-100 text-red-700 border-red-200",
    NOT_APPLICABLE:
      "bg-zinc-100 text-zinc-700 border-zinc-200",
  };

type Props = {
  projectId: string;
  itp: InspectionTestPlan;
  children: React.ReactNode;
};

export default function UpdateItpDialog({
  projectId,
  itp,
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

      <DialogContent className="max-w-xl rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            {itp.itpNumber} — {itp.title}
          </DialogTitle>
        </DialogHeader>

        <ItpForm
          key={String(open)}
          projectId={projectId}
          itp={itp}
          onClose={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function ItpForm({
  projectId,
  itp,
  onClose,
}: {
  projectId: string;
  itp: InspectionTestPlan;
  onClose: () => void;
}) {
  const [points, setPoints] = useState<
    InspectionPoint[]
  >(itp.items);

  const [loading, setLoading] =
    useState(false);

  const queryClient = useQueryClient();

  function updatePoint(
    index: number,
    patch: Partial<InspectionPoint>,
  ) {
    setPoints((prev) =>
      prev.map((point, i) =>
        i === index
          ? { ...point, ...patch }
          : point,
      ),
    );
  }

  async function handleSave(
    activate: boolean,
  ) {
    try {
      setLoading(true);

      await qaqcService.updateItp(
        projectId,
        itp.id,
        {
          items: points,

          status: activate
            ? "ACTIVE"
            : itp.status === "DRAFT"
              ? "DRAFT"
              : undefined,
        },
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "qaqc",
          "itp",
          projectId,
        ],
      });

      toast.success("ITP updated");

      onClose();
    } catch {
      toast.error(
        "Failed to update ITP",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-4 py-2">
      <div className="max-h-96 space-y-2 overflow-y-auto">
        {points.map((point, index) => (
          <div
            key={point.sequence}
            className="rounded-xl border p-3"
          >
            <div className="mb-1 flex items-center gap-2">
              <Badge variant="outline">
                {
                  POINT_TYPE_LABELS[
                    point.pointType
                  ]
                }
              </Badge>

              <span className="text-sm font-medium">
                {point.sequence}.{" "}
                {point.activity}
              </span>
            </div>

            <Select
              value={point.status}
              onValueChange={(value) =>
                updatePoint(index, {
                  status:
                    value as InspectionPointStatus,
                })
              }
            >
              <SelectTrigger className="mt-2 h-8 w-[150px] rounded-lg">
                <SelectValue>
                  <Badge
                    className={
                      resultColors[
                        point.status
                      ]
                    }
                  >
                    {point.status.replace(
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
          Save Progress
        </Button>

        {itp.status === "DRAFT" && (
          <Button
            onClick={() => handleSave(true)}
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : "Activate Plan"}
          </Button>
        )}
      </div>
    </div>
  );
}
