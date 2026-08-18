"use client";

import { ClipboardCheck, Paperclip } from "lucide-react";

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

import EmptyState from "@/shared/ui-states/EmptyState";

import FilesDialog from "@/shared/components/FilesDialog";

import { formatDate } from "@/shared/utils";

import { QualityChecklist } from "../types/qaqc.types";

import FillChecklistDialog from "./FillChecklistDialog";

const statusColors: Record<string, string> =
  {
    DRAFT:
      "bg-zinc-100 text-zinc-700 border-zinc-200",
    IN_PROGRESS:
      "bg-amber-100 text-amber-700 border-amber-200",
    COMPLETED:
      "bg-emerald-100 text-emerald-700 border-emerald-200",
  };

type Props = {
  projectId: string;
  checklists: QualityChecklist[];
};

export default function ChecklistTable({
  projectId,
  checklists,
}: Props) {
  if (!checklists.length) {
    return (
      <EmptyState
        title="No Checklists Yet"
        description="Create standard pass/fail checklists for repeated work elements like concrete pours or conduit runs."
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
              <TableHead>Linked WIR</TableHead>
              <TableHead>Created By</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Files</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {checklists.map((checklist) => (
              <TableRow key={checklist.id}>
                <TableCell className="font-medium">
                  {
                    checklist.checklistNumber
                  }
                </TableCell>

                <TableCell>
                  {checklist.title}
                </TableCell>

                <TableCell>
                  {checklist.wir
                    ?.requestNumber ?? "—"}
                </TableCell>

                <TableCell>
                  {checklist.createdBy
                    ?.fullName ?? "—"}
                </TableCell>

                <TableCell>
                  {formatDate(
                    checklist.createdAt,
                  )}
                </TableCell>

                <TableCell>
                  <FilesDialog
                    title={
                      checklist.checklistNumber
                    }
                    listUrl={`/projects/${projectId}/qaqc/checklists/${checklist.id}/files`}
                    uploadUrl={`/projects/${projectId}/qaqc/checklists/${checklist.id}/files`}
                    queryKey={[
                      "checklist",
                      checklist.id,
                    ]}
                    defaultPurpose="REFERENCE"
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
                  <Badge
                    className={
                      statusColors[
                        checklist.status
                      ]
                    }
                  >
                    {checklist.status.replace(
                      /_/g,
                      " ",
                    )}
                  </Badge>
                </TableCell>

                <TableCell className="text-right">
                  <FillChecklistDialog
                    projectId={projectId}
                    checklist={checklist}
                  >
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 rounded-lg text-xs"
                    >
                      <ClipboardCheck className="mr-1.5 h-3.5 w-3.5" />
                      Fill In
                    </Button>
                  </FillChecklistDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
