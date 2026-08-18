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

import { engineeringDocsService } from "../service";

const PRIORITIES = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
];

type Props = {
  projectId: string;
  children: React.ReactNode;
};

export default function CreateRfiDialog({
  projectId,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [subject, setSubject] =
    useState("");

  const [question, setQuestion] =
    useState("");

  const [priority, setPriority] =
    useState("MEDIUM");

  const [dueDate, setDueDate] = useState("");

  const queryClient = useQueryClient();

  async function handleSubmit() {
    if (!subject || !question) {
      toast.error(
        "Subject and question are required",
      );
      return;
    }

    try {
      setLoading(true);

      await engineeringDocsService.createRfi(
        projectId,
        {
          subject,
          question,
          priority,
          dueDate: dueDate
            ? new Date(
                dueDate,
              ).toISOString()
            : undefined,
        },
      );

      await queryClient.invalidateQueries({
        queryKey: ["rfis", projectId],
      });

      toast.success("RFI submitted");

      setSubject("");
      setQuestion("");
      setPriority("MEDIUM");
      setDueDate("");
      setOpen(false);
    } catch {
      toast.error(
        "Failed to submit RFI",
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
          <DialogTitle>New RFI</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>Subject</Label>

            <Input
              value={subject}
              onChange={(e) =>
                setSubject(
                  e.target.value,
                )
              }
              placeholder="Rebar spacing at grid line B-4"
            />
          </div>

          <div className="grid gap-2">
            <Label>Question</Label>

            <Textarea
              value={question}
              onChange={(e) =>
                setQuestion(
                  e.target.value,
                )
              }
              placeholder="Please confirm the correct rebar spacing per the structural drawing..."
              className="min-h-[100px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Priority</Label>

              <Select
                value={priority}
                onValueChange={
                  setPriority
                }
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  {PRIORITIES.map(
                    (item) => (
                      <SelectItem
                        key={item}
                        value={item}
                      >
                        {item}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>
                Due Date (optional)
              </Label>

              <Input
                type="date"
                value={dueDate}
                onChange={(e) =>
                  setDueDate(
                    e.target.value,
                  )
                }
              />
            </div>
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
                ? "Submitting..."
                : "Submit RFI"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
