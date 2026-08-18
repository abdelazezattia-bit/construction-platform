"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Badge } from "@/shared/ui/badge";

import { Button } from "@/shared/ui/button";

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

import { formatDate } from "@/shared/utils";

import { qaqcService } from "../services/qaqc.service";

import {
  NcrStatus,
  NonConformanceReport,
} from "../types/qaqc.types";

const STATUSES: NcrStatus[] = [
  "OPEN",
  "CORRECTIVE_ACTION_PROPOSED",
  "CLOSED",
];

const severityColors: Record<string, string> =
  {
    MINOR:
      "bg-zinc-100 text-zinc-700 border-zinc-200",
    MAJOR:
      "bg-amber-100 text-amber-700 border-amber-200",
    CRITICAL:
      "bg-red-100 text-red-700 border-red-200",
  };

type Props = {
  projectId: string;
  ncr: NonConformanceReport;
  children: React.ReactNode;
};

export default function UpdateNcrDialog({
  projectId,
  ncr,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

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
            {ncr.ncrNumber}
          </DialogTitle>
        </DialogHeader>

        <NcrForm
          key={String(open)}
          projectId={projectId}
          ncr={ncr}
          onClose={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function NcrForm({
  projectId,
  ncr,
  onClose,
}: {
  projectId: string;
  ncr: NonConformanceReport;
  onClose: () => void;
}) {
  const [status, setStatus] =
    useState<NcrStatus>(ncr.status);

  const [correctiveAction, setCorrectiveAction] =
    useState(ncr.correctiveAction ?? "");

  const [loading, setLoading] =
    useState(false);

  const queryClient = useQueryClient();

  async function handleSave() {
    try {
      setLoading(true);

      await qaqcService.updateNcr(
        projectId,
        ncr.id,
        {
          status,
          correctiveAction:
            correctiveAction || undefined,
        },
      );

      await queryClient.invalidateQueries({
        queryKey: ["qaqc", "ncr", projectId],
      });

      await queryClient.invalidateQueries({
        queryKey: [
          "qaqc",
          "register",
          projectId,
        ],
      });

      toast.success("NCR updated");

      onClose();
    } catch {
      toast.error(
        "Failed to update NCR",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-4 py-2">
      <div className="rounded-xl bg-muted/60 p-3">
        <div className="mb-2 flex items-center gap-2">
          <Badge
            className={
              severityColors[ncr.severity]
            }
          >
            {ncr.severity}
          </Badge>

          {ncr.location && (
            <span className="text-xs text-muted-foreground">
              {ncr.location}
            </span>
          )}
        </div>

        <p className="text-sm font-medium">
          {ncr.title}
        </p>

        <p className="mt-1 text-sm text-muted-foreground">
          {ncr.description}
        </p>

        <p className="mt-2 text-xs text-muted-foreground">
          Raised by{" "}
          {ncr.raisedBy?.fullName ?? "—"} on{" "}
          {formatDate(ncr.createdAt)}
        </p>
      </div>

      <div className="grid gap-2">
        <Label>Status</Label>

        <Select
          value={status}
          onValueChange={(value) =>
            setStatus(value as NcrStatus)
          }
        >
          <SelectTrigger className="h-11 rounded-xl">
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            {STATUSES.map((item) => (
              <SelectItem
                key={item}
                value={item}
              >
                {item.replace(/_/g, " ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-2">
        <Label>Corrective Action</Label>

        <Textarea
          value={correctiveAction}
          onChange={(e) =>
            setCorrectiveAction(
              e.target.value,
            )
          }
          className="min-h-[90px]"
          placeholder="What was done to fix it and prevent recurrence..."
        />
      </div>

      {ncr.closedBy && (
        <p className="text-xs text-muted-foreground">
          Closed by {ncr.closedBy.fullName}
          {ncr.closedAt &&
            ` on ${formatDate(ncr.closedAt)}`}
        </p>
      )}

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          variant="outline"
          onClick={onClose}
        >
          Cancel
        </Button>

        <Button
          onClick={handleSave}
          disabled={loading}
        >
          {loading
            ? "Saving..."
            : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}
