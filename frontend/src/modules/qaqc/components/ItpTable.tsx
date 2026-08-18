"use client";

import { ClipboardList, Paperclip } from "lucide-react";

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

import { InspectionTestPlan } from "../types/qaqc.types";

import UpdateItpDialog from "./UpdateItpDialog";

const statusColors: Record<string, string> =
  {
    DRAFT:
      "bg-zinc-100 text-zinc-700 border-zinc-200",
    ACTIVE:
      "bg-blue-100 text-blue-700 border-blue-200",
    CLOSED:
      "bg-emerald-100 text-emerald-700 border-emerald-200",
  };

type Props = {
  projectId: string;
  itps: InspectionTestPlan[];
};

export default function ItpTable({
  projectId,
  itps,
}: Props) {
  if (!itps.length) {
    return (
      <EmptyState
        title="No Inspection Test Plans Yet"
        description="Define hold points, witness points and reviews for a scope of work before it starts on site."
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
              <TableHead>Discipline</TableHead>
              <TableHead>Points</TableHead>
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
            {itps.map((itp) => (
              <TableRow key={itp.id}>
                <TableCell className="font-medium">
                  {itp.itpNumber}
                </TableCell>

                <TableCell>
                  {itp.title}
                </TableCell>

                <TableCell>
                  {itp.discipline ?? "—"}
                </TableCell>

                <TableCell>
                  {
                    itp.items.filter(
                      (point) =>
                        point.status !==
                        "PENDING",
                    ).length
                  }{" "}
                  / {itp.items.length}
                </TableCell>

                <TableCell>
                  {itp.createdBy
                    ?.fullName ?? "—"}
                </TableCell>

                <TableCell>
                  {formatDate(
                    itp.createdAt,
                  )}
                </TableCell>

                <TableCell>
                  <FilesDialog
                    title={itp.itpNumber}
                    listUrl={`/projects/${projectId}/qaqc/itp/${itp.id}/files`}
                    uploadUrl={`/projects/${projectId}/qaqc/itp/${itp.id}/files`}
                    queryKey={[
                      "itp",
                      itp.id,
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
                        itp.status
                      ]
                    }
                  >
                    {itp.status}
                  </Badge>
                </TableCell>

                <TableCell className="text-right">
                  <UpdateItpDialog
                    projectId={projectId}
                    itp={itp}
                  >
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 rounded-lg text-xs"
                    >
                      <ClipboardList className="mr-1.5 h-3.5 w-3.5" />
                      Track
                    </Button>
                  </UpdateItpDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
