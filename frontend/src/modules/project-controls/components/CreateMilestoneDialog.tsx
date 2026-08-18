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

import { projectControlsService } from "../services/project-controls.service";

type Props = {
  projectId: string;
  children: React.ReactNode;
};

export default function CreateMilestoneDialog({
  projectId,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [title, setTitle] = useState("");

  const [description, setDescription] =
    useState("");

  const [plannedDate, setPlannedDate] =
    useState("");

  const queryClient = useQueryClient();

  async function handleSubmit() {
    if (!title || !plannedDate) {
      toast.error(
        "Title and planned date are required",
      );

      return;
    }

    try {
      setLoading(true);

      await projectControlsService.createMilestone(
        projectId,
        {
          title,
          description:
            description || undefined,
          plannedDate: new Date(
            plannedDate,
          ).toISOString(),
        },
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "milestones",
          projectId,
        ],
      });

      toast.success(
        "Milestone created",
      );

      setTitle("");
      setDescription("");
      setPlannedDate("");

      setOpen(false);
    } catch {
      toast.error(
        "Failed to create milestone",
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
            New Milestone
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
              placeholder="Foundation Completion"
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
            <Label>Planned Date</Label>

            <Input
              type="date"
              value={plannedDate}
              onChange={(e) =>
                setPlannedDate(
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
