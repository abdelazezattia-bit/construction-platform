"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Upload } from "lucide-react";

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

import { getErrorMessage } from "@/shared/utils";

import { contractDocumentsService } from "../services/contract-documents.service";

import {
  ContractDocumentType,
  DocumentCategory,
} from "../types/contract-documents.types";

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;

const DOCUMENT_TYPES: ContractDocumentType[] =
  [
    "CONTRACT",
    "SHOP_DRAWING",
    "MATERIAL_SUBMITTAL",
    "METHOD_STATEMENT",
    "RFI",
    "REPORT",
    "OTHER",
  ];

const CATEGORIES: DocumentCategory[] = [
  "ELECTRICAL",
  "MECHANICAL",
  "CIVIL",
  "ARCHITECTURAL",
  "STRUCTURAL",
  "PROCUREMENT",
  "CONTRACTS",
  "GENERAL",
];

type Props = {
  projectId: string;
  children: React.ReactNode;
};

export default function UploadDocumentDialog({
  projectId,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [title, setTitle] = useState("");

  const [documentNumber, setDocumentNumber] =
    useState("");

  const [type, setType] =
    useState<ContractDocumentType | "">("");

  const [category, setCategory] =
    useState<DocumentCategory | "">("");

  const [description, setDescription] =
    useState("");

  const [file, setFile] =
    useState<File | null>(null);

  const queryClient = useQueryClient();

  function resetForm() {
    setTitle("");
    setDocumentNumber("");
    setType("");
    setCategory("");
    setDescription("");
    setFile(null);
  }

  async function handleSubmit() {
    if (!title || !type || !file) {
      toast.error(
        "Title, type and file are required",
      );

      return;
    }

    if (file.type !== "application/pdf") {
      toast.error(
        "Only PDF files are allowed — please export or scan this document as a PDF first",
      );

      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast.error(
        "File is too large — the limit is 25MB",
      );

      return;
    }

    try {
      setLoading(true);

      await contractDocumentsService.uploadDocument(
        projectId,
        {
          title,
          type,
          category: category || undefined,
          documentNumber:
            documentNumber || undefined,
          description:
            description || undefined,
          file,
        },
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "contract-documents",
          projectId,
        ],
      });

      toast.success(
        "Document uploaded successfully",
      );

      resetForm();

      setOpen(false);
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to upload document",
        ),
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

      <DialogContent className="max-w-xl rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            Upload Document
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>Title</Label>

            <Input
              placeholder="Structural Design Contract"
              value={title}
              onChange={(e) =>
                setTitle(e.target.value)
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Type</Label>

              <Select
                value={type}
                onValueChange={(value) =>
                  setType(
                    value as ContractDocumentType,
                  )
                }
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>

                <SelectContent>
                  {DOCUMENT_TYPES.map(
                    (item) => (
                      <SelectItem
                        key={item}
                        value={item}
                      >
                        {item.replace(
                          /_/g,
                          " ",
                        )}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>Category</Label>

              <Select
                value={category}
                onValueChange={(value) =>
                  setCategory(
                    value as DocumentCategory,
                  )
                }
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue placeholder="Optional" />
                </SelectTrigger>

                <SelectContent>
                  {CATEGORIES.map(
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
          </div>

          <div className="grid gap-2">
            <Label>
              Document Number (optional)
            </Label>

            <Input
              placeholder="DOC-001"
              value={documentNumber}
              onChange={(e) =>
                setDocumentNumber(
                  e.target.value,
                )
              }
            />
          </div>

          <div className="grid gap-2">
            <Label>
              Description (optional)
            </Label>

            <Input
              placeholder="Short note about this document"
              value={description}
              onChange={(e) =>
                setDescription(
                  e.target.value,
                )
              }
            />
          </div>

          <div className="grid gap-2">
            <Label>File (PDF only)</Label>

            <label className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 p-6 text-center transition hover:bg-muted/50">
              <input
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) =>
                  setFile(
                    e.target.files?.[0] ||
                      null,
                  )
                }
              />

              <Upload className="mb-3 h-8 w-8 text-muted-foreground" />

              <p className="font-medium">
                {file
                  ? file.name
                  : "Click to upload PDF"}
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
                ? "Uploading..."
                : "Upload"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
