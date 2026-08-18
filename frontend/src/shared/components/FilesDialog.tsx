"use client";

import { useState } from "react";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import {
  Download,
  Paperclip,
  Trash2,
  Upload,
} from "lucide-react";

import { Badge } from "@/shared/ui/badge";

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

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

import LoadingState from "@/shared/ui-states/LoadingState";

import {
  formatDate,
  getApiOrigin,
} from "@/shared/utils";

import {
  FILE_PURPOSE_COLORS,
  FILE_PURPOSE_LABELS,
  FileUploadPurpose,
} from "@/shared/types/document-file";

import { documentFilesService } from "@/shared/services/document-files.service";

const PURPOSES: FileUploadPurpose[] = [
  "SUBMITTED",
  "APPROVED_RETURNED",
  "REVISED",
  "REFERENCE",
  "OTHER",
];

type Props = {
  title: string;
  listUrl: string;
  uploadUrl: string;
  queryKey: unknown[];
  children: React.ReactNode;
  defaultPurpose?: FileUploadPurpose;
};

export default function FilesDialog({
  title,
  listUrl,
  uploadUrl,
  queryKey,
  children,
  defaultPurpose = "APPROVED_RETURNED",
}: Props) {
  const [open, setOpen] = useState(false);

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [purpose, setPurpose] =
    useState<FileUploadPurpose>(
      defaultPurpose,
    );

  const [uploading, setUploading] =
    useState(false);

  const queryClient = useQueryClient();

  const { data: files = [], isLoading } =
    useQuery({
      queryKey: ["document-files", ...queryKey],

      queryFn: () =>
        documentFilesService.list(listUrl),

      enabled: open,
    });

  async function handleUpload() {
    if (!selectedFile) {
      toast.error(
        "Choose a file to upload",
      );
      return;
    }

    try {
      setUploading(true);

      await documentFilesService.upload(
        uploadUrl,
        selectedFile,
        purpose,
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "document-files",
          ...queryKey,
        ],
      });

      toast.success("File uploaded");

      setSelectedFile(null);
    } catch {
      toast.error(
        "Failed to upload file",
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await documentFilesService.remove(id);

      await queryClient.invalidateQueries({
        queryKey: [
          "document-files",
          ...queryKey,
        ],
      });

      toast.success("File removed");
    } catch {
      toast.error(
        "Failed to remove file",
      );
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
            {title} — Files
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2 rounded-xl border p-3">
            <Label>Upload a file</Label>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                type="file"
                className="h-11 rounded-xl"
                onChange={(e) =>
                  setSelectedFile(
                    e.target.files?.[0] ??
                      null,
                  )
                }
              />

              <Select
                value={purpose}
                onValueChange={(value) =>
                  setPurpose(
                    value as FileUploadPurpose,
                  )
                }
              >
                <SelectTrigger className="h-11 w-full rounded-xl sm:w-[190px]">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  {PURPOSES.map((item) => (
                    <SelectItem
                      key={item}
                      value={item}
                    >
                      {
                        FILE_PURPOSE_LABELS[
                          item
                        ]
                      }
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              className="h-10 rounded-xl"
              onClick={handleUpload}
              disabled={
                uploading || !selectedFile
              }
            >
              <Upload className="mr-2 h-4 w-4" />
              {uploading
                ? "Uploading..."
                : "Upload"}
            </Button>
          </div>

          {isLoading ? (
            <LoadingState />
          ) : !files.length ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              <Paperclip className="mb-2 h-6 w-6" />
              No files uploaded yet
            </div>
          ) : (
            <div className="max-h-72 space-y-2 overflow-y-auto">
              {files.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between gap-3 rounded-xl border p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Badge
                        className={
                          FILE_PURPOSE_COLORS[
                            file.purpose
                          ]
                        }
                      >
                        {
                          FILE_PURPOSE_LABELS[
                            file.purpose
                          ]
                        }
                      </Badge>

                      <span className="truncate text-sm font-medium">
                        {file.originalName}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {
                        file.uploadedBy
                          .fullName
                      }{" "}
                      ·{" "}
                      {formatDate(
                        file.createdAt,
                      )}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      asChild
                    >
                      <a
                        href={`${getApiOrigin()}/${file.filePath.replaceAll("\\", "/")}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                    </Button>

                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() =>
                        handleDelete(file.id)
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
