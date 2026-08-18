"use client";

import {
  useState,
} from "react";

import { useParams } from "next/navigation";

import { useQueryClient } from "@tanstack/react-query";

import { shopDrawingsService } from "../services/shop-drawings.service";

import {
  Upload,
} from "lucide-react";

import {
  Button,
} from "@/shared/ui/button";

import {
  Input,
} from "@/shared/ui/input";

import {
  Label,
} from "@/shared/ui/label";

import {
  Textarea,
} from "@/shared/ui/textarea";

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

type Props = {
  children: React.ReactNode;
};

export default function CreateDrawingDialog({
  children,
}: Props) {
  const [
    open,
    setOpen,
  ] = useState(false);

  const params = useParams();

  const queryClient =
    useQueryClient();

  const [
    drawingNumber,
    setDrawingNumber,
  ] = useState("");

  const [
    title,
    setTitle,
  ] = useState("");

  const [
    discipline,
    setDiscipline,
  ] = useState("");

  const [
    revisionLabel,
    setRevisionLabel,
  ] = useState("Rev01");

  const [
    description,
    setDescription,
  ] = useState("");

  const [
    selectedFile,
    setSelectedFile,
  ] = useState<File | null>(
    null,
  );

  const [
    loading,
    setLoading,
  ] = useState(false);

  async function handleSubmit() {
    try {
      setLoading(true);

      const projectId =
        params.id as string;

      const drawing =
        await shopDrawingsService.createDrawing(
          projectId,
          {
            drawingNumber,
            title,
            discipline,
            description,
          },
        );

      const revision =
        await shopDrawingsService.createRevision(
          projectId,
          drawing.id,
          revisionLabel,
        );

      if (selectedFile) {
        await shopDrawingsService.uploadRevisionFile(
          projectId,
          revision.id,
          selectedFile,
          "SUBMITTED",
        );
      }

      await queryClient.invalidateQueries({
        queryKey: [
          "shop-drawings",
          projectId,
        ],
      });

      setOpen(false);
    } catch (error) {
      console.error(error);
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

      <DialogContent className="max-w-2xl rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            Create Shop Drawing
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          <div className="grid gap-2">
            <Label>
              Drawing Number
            </Label>

            <Input
              placeholder="SD-STR-001"
              value={drawingNumber}
              onChange={(e) =>
                setDrawingNumber(
                  e.target.value,
                )
              }
            />
          </div>

          <div className="grid gap-2">
            <Label>
              Drawing Title
            </Label>

            <Input
              placeholder="Foundation Layout Plan"
              value={title}
              onChange={(e) =>
                setTitle(
                  e.target.value,
                )
              }
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="grid gap-2">
              <Label>
                Discipline
              </Label>

              <Select
                value={discipline}
                onValueChange={
                  setDiscipline
                }
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue placeholder="Select discipline" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="ARCHITECTURAL">
                    Architectural
                  </SelectItem>

                  <SelectItem value="STRUCTURAL">
                    Structural
                  </SelectItem>

                  <SelectItem value="MECHANICAL">
                    Mechanical
                  </SelectItem>

                  <SelectItem value="ELECTRICAL">
                    Electrical
                  </SelectItem>

                  <SelectItem value="CIVIL">
                    Civil
                  </SelectItem>

                  <SelectItem value="GENERAL">
                    General
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>
                Revision
              </Label>

              <Input
                value={revisionLabel}
                onChange={(e) =>
                  setRevisionLabel(
                    e.target.value,
                  )
                }
                placeholder="Rev01"
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label>
              Description
            </Label>

            <Textarea
              value={description}
              onChange={(e) =>
                setDescription(
                  e.target.value,
                )
              }
              placeholder="Add drawing notes..."
              className="min-h-[120px]"
            />
          </div>

          <div className="grid gap-2">
            <Label>
              Upload Drawing
            </Label>

            <label className="flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 p-6 text-center transition hover:bg-muted/50">
              <input
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) =>
                  setSelectedFile(
                    e.target.files?.[0] ||
                      null,
                  )
                }
              />

              <Upload className="mb-3 h-8 w-8 text-muted-foreground" />

              <p className="font-medium">
                {selectedFile
                  ? selectedFile.name
                  : "Upload PDF Drawing"}
              </p>

              <p className="text-sm text-muted-foreground">
                Drag & drop or click
                to upload
              </p>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Button
              variant="outline"
              onClick={() =>
                setOpen(false)
              }
            >
              Cancel
            </Button>

            <Button
              onClick={
                handleSubmit
              }
              disabled={loading}
            >
              {loading
                ? "Submitting..."
                : "Submit Drawing"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}