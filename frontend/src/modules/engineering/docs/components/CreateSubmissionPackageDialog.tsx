"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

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

import { engineeringDocsService } from "../service";

type Props = {
  projectId: string;
  children: React.ReactNode;
};

export default function CreateSubmissionPackageDialog({
  projectId,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [title, setTitle] = useState("");

  const queryClient = useQueryClient();

  async function handleSubmit() {
    try {
      setLoading(true);

      await engineeringDocsService.createSubmissionPackage(
        projectId,
        title || undefined,
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "submission-packages",
          projectId,
        ],
      });

      toast.success(
        "Submission package created",
      );

      setTitle("");
      setOpen(false);
    } catch {
      toast.error(
        "Failed to create package",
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

      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            New Submission Package
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>
              Title (optional)
            </Label>

            <Input
              value={title}
              onChange={(e) =>
                setTitle(e.target.value)
              }
              placeholder="Structural Package - Batch 1"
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
