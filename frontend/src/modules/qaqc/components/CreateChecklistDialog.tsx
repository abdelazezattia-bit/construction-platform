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

import { qaqcService } from "../services/qaqc.service";

type Props = {
  projectId: string;
  children: React.ReactNode;
};

export default function CreateChecklistDialog({
  projectId,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [title, setTitle] = useState("");

  const [items, setItems] = useState<
    string[]
  >(["", ""]);

  const queryClient = useQueryClient();

  function updateItem(
    index: number,
    value: string,
  ) {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? value : item,
      ),
    );
  }

  function removeItem(index: number) {
    setItems((prev) =>
      prev.filter((_, i) => i !== index),
    );
  }

  async function handleSubmit() {
    const cleanItems = items
      .map((item) => item.trim())
      .filter(Boolean);

    if (!title || !cleanItems.length) {
      toast.error(
        "Title and at least one checklist item are required",
      );
      return;
    }

    try {
      setLoading(true);

      await qaqcService.createChecklist(
        projectId,
        {
          title,
          items: cleanItems.map(
            (description, index) => ({
              sequence: index + 1,
              description,
            }),
          ),
        },
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "qaqc",
          "checklists",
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

      toast.success("Checklist created");

      setTitle("");
      setItems(["", ""]);
      setOpen(false);
    } catch {
      toast.error(
        "Failed to create checklist",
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
            New Quality Checklist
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
              placeholder="Concrete Pour Checklist - Level 5 Slab"
            />
          </div>

          <div className="grid gap-2">
            <Label>Checklist Items</Label>

            <div className="space-y-2">
              {items.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2"
                >
                  <span className="w-5 text-sm text-muted-foreground">
                    {index + 1}.
                  </span>

                  <Input
                    value={item}
                    onChange={(e) =>
                      updateItem(
                        index,
                        e.target.value,
                      )
                    }
                    placeholder="Formwork cleaned and oiled"
                    className="h-10 rounded-lg"
                  />

                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 shrink-0"
                    onClick={() =>
                      removeItem(index)
                    }
                    disabled={
                      items.length <= 1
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
                setItems((prev) => [
                  ...prev,
                  "",
                ])
              }
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              Add Item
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
                : "Create Checklist"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
