"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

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

import { qaqcService } from "../services/qaqc.service";

import { NcrSeverity } from "../types/qaqc.types";

const SEVERITIES: NcrSeverity[] = [
  "MINOR",
  "MAJOR",
  "CRITICAL",
];

type Props = {
  projectId: string;
  children: React.ReactNode;
};

export default function CreateNcrDialog({
  projectId,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [title, setTitle] = useState("");

  const [description, setDescription] =
    useState("");

  const [location, setLocation] =
    useState("");

  const [severity, setSeverity] =
    useState<NcrSeverity>("MINOR");

  const [targetCloseDate, setTargetCloseDate] =
    useState("");

  const queryClient = useQueryClient();

  async function handleSubmit() {
    if (!title || !description) {
      toast.error(
        "Title and description are required",
      );
      return;
    }

    try {
      setLoading(true);

      await qaqcService.createNcr(projectId, {
        title,
        description,
        location: location || undefined,
        severity,
        targetCloseDate: targetCloseDate
          ? new Date(
              targetCloseDate,
            ).toISOString()
          : undefined,
      });

      await queryClient.invalidateQueries({
        queryKey: ["qaqc", "ncr", projectId],
      });

      await queryClient.invalidateQueries({
        queryKey: [
          "qaqc",
          "register",
          projectId,
        ],
      });

      toast.success("NCR raised");

      setTitle("");
      setDescription("");
      setLocation("");
      setSeverity("MINOR");
      setTargetCloseDate("");
      setOpen(false);
    } catch {
      toast.error("Failed to raise NCR");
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

      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            Raise Non-Conformance Report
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
              placeholder="Honeycombing in column C-14"
            />
          </div>

          <div className="grid gap-2">
            <Label>Description</Label>

            <Textarea
              value={description}
              onChange={(e) =>
                setDescription(
                  e.target.value,
                )
              }
              className="min-h-[90px]"
              placeholder="What was found, and how it deviates from spec..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Location</Label>

              <Input
                value={location}
                onChange={(e) =>
                  setLocation(
                    e.target.value,
                  )
                }
                placeholder="Level 5, Grid C-14"
              />
            </div>

            <div className="grid gap-2">
              <Label>Severity</Label>

              <Select
                value={severity}
                onValueChange={(value) =>
                  setSeverity(
                    value as NcrSeverity,
                  )
                }
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  {SEVERITIES.map((item) => (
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
          </div>

          <div className="grid gap-2">
            <Label>
              Target Close Date (optional)
            </Label>

            <Input
              type="date"
              value={targetCloseDate}
              onChange={(e) =>
                setTargetCloseDate(
                  e.target.value,
                )
              }
            />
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
                ? "Raising..."
                : "Raise NCR"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
