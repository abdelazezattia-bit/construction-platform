"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Upload } from "lucide-react";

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

import { engineeringDocsService } from "../service";

type Props = {
  projectId: string;
  children: React.ReactNode;
};

export default function CreateMaterialSubmittalDialog({
  projectId,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [title, setTitle] = useState("");

  const [description, setDescription] =
    useState("");

  const [manufacturer, setManufacturer] =
    useState("");

  const [file, setFile] =
    useState<File | null>(null);

  const queryClient = useQueryClient();

  async function handleSubmit() {
    if (!title) {
      toast.error("Title is required");
      return;
    }

    try {
      setLoading(true);

      await engineeringDocsService.createMaterialSubmittal(
        projectId,
        {
          title,
          description:
            description || undefined,
          manufacturer:
            manufacturer || undefined,
          file: file || undefined,
        },
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "material-submittals",
          projectId,
        ],
      });

      toast.success(
        "Material submittal created",
      );

      setTitle("");
      setDescription("");
      setManufacturer("");
      setFile(null);
      setOpen(false);
    } catch {
      toast.error(
        "Failed to create material submittal",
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
            New Material Submittal
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>Material / Title</Label>

            <Input
              value={title}
              onChange={(e) =>
                setTitle(e.target.value)
              }
              placeholder="Porcelain Floor Tiles - Lobby"
            />
          </div>

          <div className="grid gap-2">
            <Label>
              Manufacturer (optional)
            </Label>

            <Input
              value={manufacturer}
              onChange={(e) =>
                setManufacturer(
                  e.target.value,
                )
              }
              placeholder="RAK Ceramics"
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
              Datasheet / File (optional)
            </Label>

            <label className="flex min-h-[100px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 p-6 text-center transition hover:bg-muted/50">
              <input
                type="file"
                className="hidden"
                onChange={(e) =>
                  setFile(
                    e.target.files?.[0] ||
                      null,
                  )
                }
              />

              <Upload className="mb-2 h-6 w-6 text-muted-foreground" />

              <p className="text-sm font-medium">
                {file
                  ? file.name
                  : "Click to upload"}
              </p>
            </label>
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
