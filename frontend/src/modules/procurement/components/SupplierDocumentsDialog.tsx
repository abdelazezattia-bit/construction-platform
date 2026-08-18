"use client";

import { useState } from "react";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import {
  Download,
  FileText,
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

import LoadingState from "@/shared/ui-states/LoadingState";

import {
  formatDate,
  getApiOrigin,
} from "@/shared/utils";

import {
  DocumentFile,
  SUPPLIER_DOCUMENT_TYPE_LABELS,
  SupplierDocumentType,
} from "@/shared/types/document-file";

import { documentFilesService } from "@/shared/services/document-files.service";

import { Supplier } from "../types";

// The four standing documents that make a supplier record a
// complete vendor database, each with its own upload slot — plus a
// catch-all "other" bucket for anything else (a signed NDA, a
// bank letter...).
const SLOTS: SupplierDocumentType[] = [
  "COMMERCIAL_REGISTRATION",
  "VAT_CERTIFICATE",
  "NATIONAL_ADDRESS",
  "IBAN_CERTIFICATE",
  "OTHER",
];

type Props = {
  supplier: Supplier;
  children: React.ReactNode;
};

export default function SupplierDocumentsDialog({
  supplier,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const queryClient = useQueryClient();

  const listUrl = `/suppliers/${supplier.id}/files`;

  const { data: files = [], isLoading } =
    useQuery({
      queryKey: [
        "document-files",
        "supplier",
        supplier.id,
      ],

      queryFn: () =>
        documentFilesService.list(listUrl),

      enabled: open,
    });

  async function handleUpload(
    type: SupplierDocumentType,
    file: File,
  ) {
    try {
      await documentFilesService.upload(
        listUrl,
        file,
        "REFERENCE",
        type,
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "document-files",
          "supplier",
          supplier.id,
        ],
      });

      toast.success(
        `${SUPPLIER_DOCUMENT_TYPE_LABELS[type]} uploaded`,
      );
    } catch {
      toast.error(
        `Failed to upload ${SUPPLIER_DOCUMENT_TYPE_LABELS[type]}`,
      );
    }
  }

  async function handleDelete(id: string) {
    try {
      await documentFilesService.remove(id);

      await queryClient.invalidateQueries({
        queryKey: [
          "document-files",
          "supplier",
          supplier.id,
        ],
      });

      toast.success("File removed");
    } catch {
      toast.error(
        "Failed to remove file",
      );
    }
  }

  const filesByType = (
    type: SupplierDocumentType,
  ) =>
    files.filter(
      (f: DocumentFile) =>
        (f.supplierDocumentType ?? "OTHER") ===
        type,
    );

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>

      <DialogContent className="max-w-lg rounded-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {supplier.name} — Documents
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <LoadingState />
        ) : (
          <div className="grid gap-4 py-2">
            {SLOTS.map((type) => (
              <DocumentSlot
                key={type}
                type={type}
                files={filesByType(type)}
                onUpload={(file) =>
                  handleUpload(type, file)
                }
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function DocumentSlot({
  type,
  files,
  onUpload,
  onDelete,
}: {
  type: SupplierDocumentType;
  files: DocumentFile[];
  onUpload: (file: File) => void;
  onDelete: (id: string) => void;
}) {
  const [uploading, setUploading] =
    useState(false);

  return (
    <div className="grid gap-2 rounded-xl border p-3">
      <div className="flex items-center justify-between">
        <Label>
          {
            SUPPLIER_DOCUMENT_TYPE_LABELS[
              type
            ]
          }
        </Label>

        {files.length > 0 && (
          <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
            {files.length} on file
          </Badge>
        )}
      </div>

      {files.map((file) => (
        <div
          key={file.id}
          className="flex items-center justify-between gap-3 rounded-lg bg-muted/50 p-2"
        >
          <div className="flex min-w-0 items-center gap-2">
            <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />

            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {file.originalName}
              </p>

              <p className="text-xs text-muted-foreground">
                {formatDate(file.createdAt)}
              </p>
            </div>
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
                onDelete(file.id)
              }
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ))}

      <div className="flex items-center gap-2">
        <Input
          type="file"
          className="h-10 rounded-lg text-xs"
          disabled={uploading}
          onChange={async (e) => {
            const file = e.target.files?.[0];

            if (!file) {
              return;
            }

            setUploading(true);
            await onUpload(file);
            setUploading(false);
            e.target.value = "";
          }}
        />

        {uploading && (
          <Upload className="h-4 w-4 shrink-0 animate-pulse text-muted-foreground" />
        )}
      </div>
    </div>
  );
}
