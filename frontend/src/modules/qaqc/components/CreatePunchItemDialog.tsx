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

import { PunchItemPriority } from "../types/qaqc.types";

const PRIORITIES: PunchItemPriority[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
];

type Props = {
  projectId: string;
  children: React.ReactNode;
};

export default function CreatePunchItemDialog({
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

  const [priority, setPriority] =
    useState<PunchItemPriority>("MEDIUM");

  const [dueDate, setDueDate] = useState("");

  const queryClient = useQueryClient();

  async function handleSubmit() {
    if (!title) {
      toast.error("Title is required");
      return;
    }

    try {
      setLoading(true);

      await qaqcService.createPunchItem(
        projectId,
        {
          title,
          description:
            description || undefined,
          location: location || undefined,
          priority,
          dueDate: dueDate
            ? new Date(
                dueDate,
              ).toISOString()
            : undefined,
        },
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "qaqc",
          "punch-list",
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

      toast.success("Punch item added");

      setTitle("");
      setDescription("");
      setLocation("");
      setPriority("MEDIUM");
      setDueDate("");
      setOpen(false);
    } catch {
      toast.error(
        "Failed to add punch item",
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
            New Punch List Item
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
              placeholder="Paint touch-up needed in corridor"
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
              className="min-h-[70px]"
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
                placeholder="Tower A, Level 3, Unit 302"
              />
            </div>

            <div className="grid gap-2">
              <Label>Priority</Label>

              <Select
                value={priority}
                onValueChange={(value) =>
                  setPriority(
                    value as PunchItemPriority,
                  )
                }
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  {PRIORITIES.map((item) => (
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
            <Label>Due Date (optional)</Label>

            <Input
              type="date"
              value={dueDate}
              onChange={(e) =>
                setDueDate(e.target.value)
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
                ? "Adding..."
                : "Add Item"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
