"use client";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Badge } from "@/shared/ui/badge";

import { Button } from "@/shared/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

import EmptyState from "@/shared/ui-states/EmptyState";

import { formatDate } from "@/shared/utils";

import { useProjectDrawings } from "@/modules/engineering/shop-drawings/hooks/useShopDrawings";

import { engineeringDocsService } from "../service";

import { SubmissionPackage } from "../types";

const statusColors: Record<string, string> =
  {
    DRAFT:
      "bg-zinc-100 text-zinc-700 border-zinc-200",
    SUBMITTED:
      "bg-blue-100 text-blue-700 border-blue-200",
    UNDER_REVIEW:
      "bg-amber-100 text-amber-700 border-amber-200",
    CLOSED:
      "bg-zinc-200 text-zinc-700 border-zinc-300",
  };

type Props = {
  projectId: string;
  packages: SubmissionPackage[];
};

export default function SubmissionPackageTable({
  projectId,
  packages,
}: Props) {
  const queryClient = useQueryClient();

  const { data: drawings = [] } =
    useProjectDrawings(projectId);

  const availableRevisions = drawings
    .filter(
      (drawing) =>
        drawing.currentRevision &&
        !drawing.currentRevision
          .submissionPackageId,
    )
    .map((drawing) => ({
      revisionId:
        drawing.currentRevision!.id,
      label: `${drawing.drawingNumber} · ${drawing.title} (${drawing.currentRevision!.revisionLabel})`,
    }));

  async function handleAddRevision(
    packageId: string,
    revisionId: string,
  ) {
    try {
      await engineeringDocsService.addRevisionToPackage(
        projectId,
        packageId,
        revisionId,
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "submission-packages",
          projectId,
        ],
      });

      toast.success(
        "Revision added to package",
      );
    } catch {
      toast.error(
        "Failed to add revision",
      );
    }
  }

  async function handleSubmit(
    packageId: string,
  ) {
    try {
      await engineeringDocsService.submitPackage(
        projectId,
        packageId,
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "submission-packages",
          projectId,
        ],
      });

      toast.success(
        "Package submitted",
      );
    } catch {
      toast.error(
        "Failed to submit package",
      );
    }
  }

  if (!packages.length) {
    return (
      <EmptyState
        title="No Submission Packages Yet"
        description="Group multiple shop drawing revisions into one package before sending to the consultant."
      />
    );
  }

  return (
    <div className="content-spacing">
      {packages.map((pkg) => (
        <div
          key={pkg.id}
          className="dashboard-card p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold">
                {pkg.packageNumber}
                {pkg.title
                  ? ` — ${pkg.title}`
                  : ""}
              </p>

              <p className="text-xs text-muted-foreground">
                Created{" "}
                {formatDate(
                  pkg.createdAt,
                )}
                {pkg.submittedAt &&
                  ` · Submitted ${formatDate(pkg.submittedAt)}`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Badge
                className={
                  statusColors[
                    pkg.status
                  ]
                }
              >
                {pkg.status}
              </Badge>

              {pkg.status ===
                "DRAFT" && (
                <Button
                  size="sm"
                  className="h-8 rounded-lg text-xs"
                  disabled={
                    !pkg.revisions.length
                  }
                  onClick={() =>
                    handleSubmit(pkg.id)
                  }
                >
                  Submit Package
                </Button>
              )}
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {pkg.revisions.length ? (
              pkg.revisions.map(
                (revision) => (
                  <div
                    key={revision.id}
                    className="rounded-lg border px-3 py-2 text-sm"
                  >
                    {
                      revision.drawing
                        .drawingNumber
                    }{" "}
                    ·{" "}
                    {
                      revision.drawing
                        .title
                    }{" "}
                    (
                    {
                      revision.revisionLabel
                    }
                    )
                  </div>
                ),
              )
            ) : (
              <p className="text-sm text-muted-foreground">
                No revisions added yet.
              </p>
            )}
          </div>

          {pkg.status === "DRAFT" && (
            <div className="mt-4">
              <Select
                onValueChange={(
                  value,
                ) =>
                  handleAddRevision(
                    pkg.id,
                    value,
                  )
                }
              >
                <SelectTrigger className="h-10 w-full rounded-xl sm:w-[340px]">
                  <SelectValue placeholder="+ Add a drawing revision..." />
                </SelectTrigger>

                <SelectContent>
                  {availableRevisions.length ? (
                    availableRevisions.map(
                      (item) => (
                        <SelectItem
                          key={
                            item.revisionId
                          }
                          value={
                            item.revisionId
                          }
                        >
                          {item.label}
                        </SelectItem>
                      ),
                    )
                  ) : (
                    <div className="px-3 py-2 text-sm text-muted-foreground">
                      No unassigned
                      revisions available
                    </div>
                  )}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
