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

import { qaqcService } from "../services/qaqc.service";

type Props = {
  projectId: string;
  kind: "mir" | "wir";
  children: React.ReactNode;
};

export default function CreateInspectionDialog({
  projectId,
  kind,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [title, setTitle] = useState("");

  const [description, setDescription] =
    useState("");

  const [scheduledDate, setScheduledDate] =
    useState("");

  const queryClient = useQueryClient();

  async function handleSubmit() {
    if (!title) {
      toast.error("Title is required");

      return;
    }

    try {
      setLoading(true);

      const data = {
        title,
        description:
          description || undefined,
        scheduledDate: scheduledDate
          ? new Date(
              scheduledDate,
            ).toISOString()
          : undefined,
      };

      if (kind === "mir") {
        await qaqcService.createMir(
          projectId,
          data,
        );
      } else {
        await qaqcService.createWir(
          projectId,
          data,
        );
      }

      await queryClient.invalidateQueries({
        queryKey: ["qaqc", kind, projectId],
      });

      toast.success(
        `${kind.toUpperCase()} created successfully`,
      );

      setTitle("");
      setDescription("");
      setScheduledDate("");

      setOpen(false);
    } catch {
      toast.error(
        `Failed to create ${kind.toUpperCase()}`,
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

      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            New{" "}
            {kind === "mir"
              ? "Material Inspection Request"
              : "Work Inspection Request"}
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
              placeholder={
                kind === "mir"
                  ? "Rebar delivery inspection"
                  : "Concrete pour - Block A"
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
            />
          </div>

          <div className="grid gap-2">
            <Label>
              Scheduled Date (optional)
            </Label>

            <Input
              type="date"
              value={scheduledDate}
              onChange={(e) =>
                setScheduledDate(
                  e.target.value,
                )
              }
            />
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
                ? "Creating..."
                : "Create"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
