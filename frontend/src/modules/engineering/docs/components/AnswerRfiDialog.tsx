"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Button } from "@/shared/ui/button";

import { Textarea } from "@/shared/ui/textarea";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";

import { engineeringDocsService } from "../service";

import { Rfi } from "../types";

type Props = {
  projectId: string;
  rfi: Rfi;
  children: React.ReactNode;
};

export default function AnswerRfiDialog({
  projectId,
  rfi,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [answer, setAnswer] = useState(
    rfi.answer ?? "",
  );

  const queryClient = useQueryClient();

  async function handleSubmit() {
    if (!answer.trim()) {
      toast.error(
        "Write an answer first",
      );
      return;
    }

    try {
      setLoading(true);

      await engineeringDocsService.answerRfi(
        projectId,
        rfi.id,
        answer,
      );

      await queryClient.invalidateQueries({
        queryKey: ["rfis", projectId],
      });

      toast.success("RFI answered");

      setOpen(false);
    } catch {
      toast.error(
        "Failed to answer RFI",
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
            {rfi.rfiNumber} —{" "}
            {rfi.subject}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="rounded-xl border bg-muted/30 p-3 text-sm">
            {rfi.question}
          </div>

          <Textarea
            value={answer}
            onChange={(e) =>
              setAnswer(e.target.value)
            }
            placeholder="Write the answer..."
            className="min-h-[120px]"
          />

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
                ? "Saving..."
                : "Submit Answer"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
