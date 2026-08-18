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

import EmptyState from "@/shared/ui-states/EmptyState";

import FilesDialog from "@/shared/components/FilesDialog";

import { formatDate } from "@/shared/utils";

import { NonConformanceReport } from "../types/qaqc.types";

import UpdateNcrDialog from "./UpdateNcrDialog";

const severityColors: Record<string, string> =
  {
    MINOR:
      "bg-zinc-100 text-zinc-700 border-zinc-200",
    MAJOR:
      "bg-amber-100 text-amber-700 border-amber-200",
    CRITICAL:
      "bg-red-100 text-red-700 border-red-200",
  };

const statusColors: Record<string, string> =
  {
    OPEN: "bg-red-100 text-red-700 border-red-200",
    CORRECTIVE_ACTION_PROPOSED:
      "bg-amber-100 text-amber-700 border-amber-200",
    CLOSED:
      "bg-emerald-100 text-emerald-700 border-emerald-200",
  };

type Props = {
  projectId: string;
  ncrs: NonConformanceReport[];
};

export default function NcrTable({
  projectId,
  ncrs,
}: Props) {
  if (!ncrs.length) {
    return (
      <EmptyState
        title="No NCRs Yet"
        description="Raise a Non-Conformance Report when work or materials deviate from spec, and track it through to a closed corrective action."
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
              <TableHead>Severity</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Raised By</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Files</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {ncrs.map((ncr) => (
              <TableRow key={ncr.id}>
                <TableCell className="font-medium">
                  {ncr.ncrNumber}
                </TableCell>

                <TableCell>
                  {ncr.title}
                </TableCell>

                <TableCell>
                  <Badge
                    className={
                      severityColors[
                        ncr.severity
                      ]
                    }
                  >
                    {ncr.severity}
                  </Badge>
                </TableCell>

                <TableCell>
                  {ncr.location ?? "—"}
                </TableCell>

                <TableCell>
                  {ncr.raisedBy?.fullName ??
                    "—"}
                </TableCell>

                <TableCell>
                  {formatDate(
                    ncr.createdAt,
                  )}
                </TableCell>

                <TableCell>
                  <FilesDialog
                    title={ncr.ncrNumber}
                    listUrl={`/projects/${projectId}/qaqc/ncr/${ncr.id}/files`}
                    uploadUrl={`/projects/${projectId}/qaqc/ncr/${ncr.id}/files`}
                    queryKey={[
                      "ncr",
                      ncr.id,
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
                  <UpdateNcrDialog
                    projectId={projectId}
                    ncr={ncr}
                  >
                    <button className="cursor-pointer">
                      <Badge
                        className={
                          statusColors[
                            ncr.status
                          ]
                        }
                      >
                        {ncr.status.replace(
                          /_/g,
                          " ",
                        )}
                      </Badge>
                    </button>
                  </UpdateNcrDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
