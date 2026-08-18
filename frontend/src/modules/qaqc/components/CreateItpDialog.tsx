"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Plus, X } from "lucide-react";

import { Button } from "@/shared/ui/button";

import { Input } from "@/shared/ui/input";

import { Label } from "@/shared/ui/label";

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

import { InspectionPointType } from "../types/qaqc.types";

const POINT_TYPES: InspectionPointType[] = [
  "HOLD_POINT",
  "WITNESS_POINT",
  "REVIEW",
  "SURVEILLANCE",
];

const POINT_TYPE_LABELS: Record<
  InspectionPointType,
  string
> = {
  HOLD_POINT: "Hold Point",
  WITNESS_POINT: "Witness Point",
  REVIEW: "Review",
  SURVEILLANCE: "Surveillance",
};

type DraftPoint = {
  activity: string;
  pointType: InspectionPointType;
};

type Props = {
  projectId: string;
  children: React.ReactNode;
};

export default function CreateItpDialog({
  projectId,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [title, setTitle] = useState("");

  const [points, setPoints] = useState<
    DraftPoint[]
  >([
    {
      activity: "",
      pointType: "WITNESS_POINT",
    },
  ]);

  const queryClient = useQueryClient();

  function updatePoint(
    index: number,
    patch: Partial<DraftPoint>,
  ) {
    setPoints((prev) =>
      prev.map((point, i) =>
        i === index
          ? { ...point, ...patch }
          : point,
      ),
    );
  }

  function removePoint(index: number) {
    setPoints((prev) =>
      prev.filter((_, i) => i !== index),
    );
  }

  async function handleSubmit() {
    const cleanPoints = points.filter(
      (point) => point.activity.trim(),
    );

    if (!title || !cleanPoints.length) {
      toast.error(
        "Title and at least one inspection point are required",
      );
      return;
    }

    try {
      setLoading(true);

      await qaqcService.createItp(
        projectId,
        {
          title,
          items: cleanPoints.map(
            (point, index) => ({
              sequence: index + 1,
              activity: point.activity,
              pointType: point.pointType,
              status: "PENDING",
            }),
          ),
        },
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "qaqc",
          "itp",
          projectId,
        ],
      });

      await queryClient.invalidateQueries({
        queryKey: [
          "qaqc",
          "register",
          projectId,
        ],
      });

      toast.success(
        "Inspection Test Plan created",
      );

      setTitle("");
      setPoints([
        {
          activity: "",
          pointType: "WITNESS_POINT",
        },
      ]);
      setOpen(false);
    } catch {
      toast.error("Failed to create ITP");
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

      <DialogContent className="max-w-xl rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            New Inspection Test Plan
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>Title</Label>

            <Input
              value={title}
              onChange={(e) =>
                setTitle(e.target.value)
              }
              placeholder="Structural Concrete Works ITP"
            />
          </div>

          <div className="grid gap-2">
            <Label>Inspection Points</Label>

            <div className="space-y-2">
              {points.map((point, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2"
                >
                  <span className="w-5 text-sm text-muted-foreground">
                    {index + 1}.
                  </span>

                  <Input
                    value={point.activity}
                    onChange={(e) =>
                      updatePoint(index, {
                        activity:
                          e.target.value,
                      })
                    }
                    placeholder="Rebar inspection before pour"
                    className="h-10 rounded-lg"
                  />

                  <Select
                    value={point.pointType}
                    onValueChange={(
                      value,
                    ) =>
                      updatePoint(index, {
                        pointType:
                          value as InspectionPointType,
                      })
                    }
                  >
                    <SelectTrigger className="h-10 w-[160px] shrink-0 rounded-lg">
                      <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                      {POINT_TYPES.map(
                        (type) => (
                          <SelectItem
                            key={type}
                            value={type}
                          >
                            {
                              POINT_TYPE_LABELS[
                                type
                              ]
                            }
                          </SelectItem>
                        ),
                      )}
                    </SelectContent>
                  </Select>

                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 shrink-0"
                    onClick={() =>
                      removePoint(index)
                    }
                    disabled={
                      points.length <= 1
                    }
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              className="h-9 w-fit rounded-lg"
              onClick={() =>
                setPoints((prev) => [
                  ...prev,
                  {
                    activity: "",
                    pointType:
                      "WITNESS_POINT",
                  },
                ])
              }
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              Add Point
            </Button>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>

            <Button
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading
                ? "Creating..."
                : "Create ITP"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
