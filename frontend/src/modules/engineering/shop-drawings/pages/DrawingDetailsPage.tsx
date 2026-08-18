"use client";

import { useState } from "react";

import {
  useDrawing,
} from "../hooks/useShopDrawings";

import {
  Download,
  MessageSquare,
  Clock3,
  Paperclip,
 FileText,
} from "lucide-react";

import {
  Badge,
} from "@/shared/ui/badge";

import {
  Button,
} from "@/shared/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";

import AddCommentDialog from "../components/AddCommentDialog";

import RevisionFilesDialog from "../components/RevisionFilesDialog";

import { getApiOrigin } from "@/shared/utils";

type Props = {
  projectId: string;
  drawingId: string;
};

export default function DrawingDetailsPage({
  projectId,
  drawingId,
}: Props) {
  const {
  data: drawing,
  isLoading,
} = useDrawing(
  projectId,
  drawingId,
);

const revisions =
  drawing?.revisions || [];


  const [
  selectedRevisionId,
  setSelectedRevisionId,
] = useState("");

  const selectedRevision =
    revisions.find(
      (revision) =>
        revision.id ===
        selectedRevisionId,
    ) ||
    drawing?.currentRevision;

  // Prefer showing the consultant's approved/stamped-back copy
  // once it exists; fall back to the original submission, then
  // to whatever file happens to be on the revision.
  const revisionFiles =
    selectedRevision?.files ?? [];

  const pdfFile =
    revisionFiles.find(
      (file) =>
        file.purpose ===
        "APPROVED_RETURNED",
    ) ??
    revisionFiles.find(
      (file) =>
        file.purpose === "SUBMITTED",
    ) ??
    revisionFiles[0];

    const pdfUrl = pdfFile
      ? `${getApiOrigin()}/${pdfFile.storageKey.replaceAll("\\", "/")}`
      : null;

  const selectedRevisionComments =
    selectedRevision?.comments || [];

  return (
    <div className="content-spacing">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <Badge>
              {drawing?.currentStatus}
            </Badge>

            <span className="text-sm text-muted-foreground">
              {
                selectedRevision?.revisionLabel
              }
            </span>
          </div>

          <h1>
            {isLoading
              ? "Loading..."
              : drawing?.title}
          </h1>

          <p className="text-muted-foreground">
            {isLoading
              ? "Loading..."
              : drawing?.drawingNumber}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <AddCommentDialog
            revisionLabel={
              selectedRevision?.revisionLabel || "Rev01"
            }
            revisionId={
              selectedRevision?.id || ""
            }
            drawingId={
              drawing?.id || ""
            }
          >
            <Button
              variant="outline"
              className="rounded-xl"
            >
              <MessageSquare className="mr-2 h-4 w-4" />

              Add Comment
            </Button>
          </AddCommentDialog>

          <RevisionFilesDialog
            projectId={projectId}
            revisionId={
              selectedRevision?.id || ""
            }
            revisionLabel={
              selectedRevision?.revisionLabel ||
              "Revision"
            }
          >
            <Button
              variant="outline"
              className="rounded-xl"
              disabled={
                !selectedRevision?.id
              }
            >
              <Paperclip className="mr-2 h-4 w-4" />
              Files
            </Button>
          </RevisionFilesDialog>

          <Button
            className="rounded-xl"
            disabled={!pdfUrl}
            onClick={() => {
              if (pdfUrl) {
                window.open(
                  pdfUrl,
                  "_blank",
                );
              }
            }}
          >
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <Card className="dashboard-card overflow-hidden">
            <CardHeader>
              <CardTitle>
                Drawing Preview
              </CardTitle>
            </CardHeader>

            <CardContent>
              {pdfUrl ? (
                <iframe
                  src={pdfUrl}
                  className="h-[700px] w-full rounded-2xl border"
                  title="Drawing PDF"
                />
              ) : (
                <div className="flex min-h-[700px] items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20">
                  <div className="text-center">
                    <FileText className="mx-auto mb-4 h-14 w-14 text-muted-foreground" />

                    <p className="text-lg font-medium">
                      No PDF Available
                    </p>

                    <p className="text-sm text-muted-foreground">
                      No drawing file uploaded for this revision
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle>
                Drawing Information
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-5">
              <div>
                <p className="text-sm text-muted-foreground">
                  Discipline
                </p>

                <p className="font-medium">
                  {drawing?.discipline}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Submission Date
                </p>

                <p className="font-medium">
                    {drawing?.currentRevision?.submittedAt?.split("T")[0]}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Workflow Status
                </p>

                <Badge>
                  {
                    selectedRevision?.status
                  }
                </Badge>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Active Revision
                </p>

                <p className="font-medium">
                    {drawing?.currentRevision?.revisionLabel}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Remarks
                </p>

                <p className="font-medium">
                    {drawing?.currentRevision?.internalRemarks ||
                      drawing?.currentRevision?.consultantRemarks ||
                      "-"}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle>
                Revision History
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              {revisions.map(
                (revision) => (
                  <button
                    key={revision.id}
                    onClick={() =>
                      setSelectedRevisionId(
                        revision.id,
                      )
                    }
                    className={`w-full rounded-2xl border p-4 text-left transition-all ${
                      selectedRevisionId ===
                      revision.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <div className="flex gap-4">
                      <div className="mt-1">
                        <Clock3 className="h-4 w-4 text-muted-foreground" />
                      </div>

                      <div className="flex-1">
                        <div className="mb-2 flex items-center justify-between">
                          <p className="font-medium">
                            {
                              revision.revisionLabel
                            }
                          </p>

                          <Badge>
                            {
                              revision.status
                            }
                          </Badge>
                        </div>

                        <p className="text-sm text-muted-foreground">
                          {
                            revision.internalRemarks ||
                            revision.consultantRemarks ||
                            "-"
                          }
                        </p>

                        <p className="mt-2 text-xs text-muted-foreground">
                          {
                            revision.submittedAt
                            ?.split("T")[0] || "-"
                          }
                        </p>
                      </div>
                    </div>
                  </button>
                ),
              )}
            </CardContent>
          </Card>

          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle>
                Revision Comments
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              {selectedRevisionComments.length >
              0 ? (
                selectedRevisionComments.map(
                  (comment) => (
                    <div
                      key={comment.id}
                      className="rounded-2xl border border-border p-4"
                    >
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium">
                            User
                          </p>

                          <p className="text-xs text-muted-foreground">
                            {comment.isInternal
                              ? "Internal Comment"
                              : "External Comment"}
                          </p>
                        </div>

                        <p className="text-xs text-muted-foreground">
                          {new Date(
                            comment.createdAt
                          ).toLocaleString()}
                        </p>
                      </div>

                      <p className="text-sm leading-6 text-muted-foreground">
                        {
                          comment.content
                        }
                      </p>
                    </div>
                  ),
                )
              ) : (
                <div className="rounded-2xl border border-dashed border-border p-6 text-center">
                  <p className="text-sm text-muted-foreground">
                    No comments available
                    for this revision
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}