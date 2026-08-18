"use client";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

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

import { qaqcService } from "../services/qaqc.service";

import {
  PunchItemStatus,
  PunchListItem,
} from "../types/qaqc.types";

const STATUSES: PunchItemStatus[] = [
  "OPEN",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
];

const priorityColors: Record<string, string> =
  {
    LOW: "bg-zinc-100 text-zinc-700 border-zinc-200",
    MEDIUM:
      "bg-amber-100 text-amber-700 border-amber-200",
    HIGH: "bg-red-100 text-red-700 border-red-200",
  };

const statusColors: Record<string, string> =
  {
    OPEN: "bg-red-100 text-red-700 border-red-200",
    IN_PROGRESS:
      "bg-amber-100 text-amber-700 border-amber-200",
    RESOLVED:
      "bg-blue-100 text-blue-700 border-blue-200",
    CLOSED:
      "bg-emerald-100 text-emerald-700 border-emerald-200",
  };

type Props = {
  projectId: string;
  items: PunchListItem[];
};

export default function PunchListTable({
  projectId,
  items,
}: Props) {
  const queryClient = useQueryClient();

  async function handleStatusChange(
    id: string,
    status: string,
  ) {
    try {
      await qaqcService.updatePunchItem(
        projectId,
        id,
        { status: status as PunchItemStatus },
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "qaqc",
          "punch-list",
          projectId,
        ],
      });

      toast.success("Status updated");
    } catch {
      toast.error(
        "Failed to update status",
      );
    }
  }

  if (!items.length) {
    return (
      <EmptyState
        title="No Punch List Items Yet"
        description="Log snags found before handover of a work area and track them through to closure."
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
              <TableHead>Location</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Raised By</TableHead>
              <TableHead>Due</TableHead>
              <TableHead>Files</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">
                  {item.itemNumber}
                </TableCell>

                <TableCell>
                  {item.title}
                </TableCell>

                <TableCell>
                  {item.location ?? "—"}
                </TableCell>

                <TableCell>
                  <Badge
                    className={
                      priorityColors[
                        item.priority
                      ]
                    }
                  >
                    {item.priority}
                  </Badge>
                </TableCell>

                <TableCell>
                  {item.raisedBy
                    ?.fullName ?? "—"}
                </TableCell>

                <TableCell>
                  {item.dueDate
                    ? formatDate(
                        item.dueDate,
                      )
                    : "—"}
                </TableCell>

                <TableCell>
                  <FilesDialog
                    title={
                      item.itemNumber
                    }
                    listUrl={`/projects/${projectId}/qaqc/punch-list/${item.id}/files`}
                    uploadUrl={`/projects/${projectId}/qaqc/punch-list/${item.id}/files`}
                    queryKey={[
                      "punch-item",
                      item.id,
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
                  <Select
                    value={item.status}
                    onValueChange={(
                      value,
                    ) =>
                      handleStatusChange(
                        item.id,
                        value,
                      )
                    }
                  >
                    <SelectTrigger className="h-9 w-[150px] rounded-lg">
                      <SelectValue>
                        <Badge
                          className={
                            statusColors[
                              item.status
                            ]
                          }
                        >
                          {item.status.replace(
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
