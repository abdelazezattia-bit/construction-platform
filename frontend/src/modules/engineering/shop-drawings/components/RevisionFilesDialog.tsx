"use client";

import { useState } from "react";

import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { toast } from "sonner";

import {
  Download,
  Paperclip,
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

import { formatDate, getApiOrigin } from "@/shared/utils";

import { shopDrawingsService } from "../services/shop-drawings.service";

import { RevisionFilePurpose } from "../types/shop-drawings.types";

const PURPOSE_LABELS: Record<
  RevisionFilePurpose,
  string
> = {
  SUBMITTED: "Submitted",
  APPROVED_RETURNED:
    "Approved / Returned",
  REVISED: "Revised",
  REFERENCE: "Reference",
  OTHER: "Other",
};

const PURPOSE_COLORS: Record<
  RevisionFilePurpose,
  string
> = {
  SUBMITTED:
    "bg-blue-100 text-blue-700 border-blue-200",
  APPROVED_RETURNED:
    "bg-emerald-100 text-emerald-700 border-emerald-200",
  REVISED:
    "bg-amber-100 text-amber-700 border-amber-200",
  REFERENCE:
    "bg-zinc-100 text-zinc-700 border-zinc-200",
  OTHER:
    "bg-zinc-100 text-zinc-700 border-zinc-200",
};

const PURPOSES: RevisionFilePurpose[] = [
  "SUBMITTED",
  "APPROVED_RETURNED",
  "REVISED",
  "REFERENCE",
  "OTHER",
];

type Props = {
  projectId: string;
  revisionId: string;
  revisionLabel: string;
  children: React.ReactNode;
};

export default function RevisionFilesDialog({
  projectId,
  revisionId,
  revisionLabel,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [purpose, setPurpose] =
    useState<RevisionFilePurpose>(
      "APPROVED_RETURNED",
    );

  const [uploading, setUploading] =
    useState(false);

  const queryClient = useQueryClient();

  const { data: files = [], isLoading } =
    useQuery({
      queryKey: [
        "revision-files",
        revisionId,
      ],

      queryFn: () =>
        shopDrawingsService.getRevisionFiles(
          projectId,
          revisionId,
        ),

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

      await shopDrawingsService.uploadRevisionFile(
        projectId,
        revisionId,
        selectedFile,
        purpose,
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "revision-files",
          revisionId,
        ],
      });

      await queryClient.invalidateQueries({
        queryKey: ["shop-drawings"],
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
            {revisionLabel} — Files
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2 rounded-xl border p-3">
            <Label>Upload a file</Label>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                type="file"
                accept=".pdf"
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
                    value as RevisionFilePurpose,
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
                        PURPOSE_LABELS[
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
                          PURPOSE_COLORS[
                            file.purpose
                          ]
                        }
                      >
                        {
                          PURPOSE_LABELS[
                            file.purpose
                          ]
                        }
                      </Badge>

                      <span className="truncate text-sm font-medium">
                        {file.originalName}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDate(
                        file.createdAt,
                      )}
                    </p>
                  </div>

                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 shrink-0"
                    asChild
                  >
                    <a
                      href={`${getApiOrigin()}/${file.storageKey.replaceAll("\\", "/")}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Download className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
