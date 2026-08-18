"use client";

import { Paperclip } from "lucide-react";

import { Badge } from "@/shared/ui/badge";

import { Button } from "@/shared/ui/button";

import { Card, CardContent } from "@/shared/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

import EmptyState from "@/shared/ui-states/EmptyState";

import FilesDialog from "@/shared/components/FilesDialog";

import { formatDate } from "@/shared/utils";

import { EngineeringDoc, WorkflowStatus } from "../types";

const STATUSES: WorkflowStatus[] = [
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "APPROVED_WITH_COMMENTS",
  "REJECTED",
  "REVISE_AND_RESUBMIT",
  "CLOSED",
];

const statusColors: Record<string, string> =
  {
    DRAFT:
      "bg-zinc-100 text-zinc-700 border-zinc-200",
    SUBMITTED:
      "bg-blue-100 text-blue-700 border-blue-200",
    UNDER_REVIEW:
      "bg-amber-100 text-amber-700 border-amber-200",
    APPROVED:
      "bg-emerald-100 text-emerald-700 border-emerald-200",
    APPROVED_WITH_COMMENTS:
      "bg-emerald-100 text-emerald-700 border-emerald-200",
    REJECTED:
      "bg-red-100 text-red-700 border-red-200",
    REVISE_AND_RESUBMIT:
      "bg-amber-100 text-amber-700 border-amber-200",
    CLOSED:
      "bg-zinc-200 text-zinc-700 border-zinc-300",
  };

type Props = {
  projectId: string;
  endpoint:
    | "method-statements"
    | "design-calculations"
    | "material-submittals";
  docs: EngineeringDoc[];
  emptyTitle: string;
  emptyDescription: string;
  extraColumn?: {
    label: string;
    render: (doc: EngineeringDoc) => string;
  };
  onStatusChange: (
    id: string,
    status: string,
  ) => void;
};

export default function DocTable({
  projectId,
  endpoint,
  docs,
  emptyTitle,
  emptyDescription,
  extraColumn,
  onStatusChange,
}: Props) {
  if (!docs.length) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <Card className="dashboard-card">
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>No.</TableHead>
              <TableHead>Title</TableHead>
              {extraColumn && (
                <TableHead>
                  {extraColumn.label}
                </TableHead>
              )}
              <TableHead>
                Submitted By
              </TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Files</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {docs.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell className="font-medium">
                  {doc.documentNumber ??
                    doc.materialNumber}
                </TableCell>

                <TableCell>
                  {doc.title}
                </TableCell>

                {extraColumn && (
                  <TableCell>
                    {extraColumn.render(
                      doc,
                    ) || "-"}
                  </TableCell>
                )}

                <TableCell>
                  {doc.submittedBy
                    ?.fullName ?? "-"}
                </TableCell>

                <TableCell>
                  {formatDate(
                    doc.createdAt,
                  )}
                </TableCell>

                <TableCell>
                  <FilesDialog
                    title={
                      doc.documentNumber ??
                      doc.materialNumber ??
                      doc.title
                    }
                    listUrl={`/projects/${projectId}/engineering/${endpoint}/${doc.id}/files`}
                    uploadUrl={`/projects/${projectId}/engineering/${endpoint}/${doc.id}/files`}
                    queryKey={[
                      endpoint,
                      doc.id,
                    ]}
                  >
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                    >
                      <Paperclip className="h-4 w-4" />
                    </Button>
                  </FilesDialog>
                </TableCell>

                <TableCell>
                  <Select
                    value={doc.status}
                    onValueChange={(
                      value,
                    ) =>
                      onStatusChange(
                        doc.id,
                        value,
                      )
                    }
                  >
                    <SelectTrigger className="h-9 w-[190px] rounded-lg">
                      <SelectValue>
                        <Badge
                          className={
                            statusColors[
                              doc.status
                            ]
                          }
                        >
                          {doc.status.replace(
                            /_/g,
                            " ",
                          )}
                        </Badge>
                      </SelectValue>
                    </SelectTrigger>

                    <SelectContent>
                      {STATUSES.map(
                        (status) => (
                          <SelectItem
                            key={status}
                            value={status}
                          >
                            {status.replace(
                              /_/g,
                              " ",
                            )}
                          </SelectItem>
                        ),
                      )}
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
