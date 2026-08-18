"use client";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Paperclip } from "lucide-react";

import { Badge } from "@/shared/ui/badge";

import { Button } from "@/shared/ui/button";

import { Card, CardContent } from "@/shared/ui/card";

import FilesDialog from "@/shared/components/FilesDialog";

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

import LoadingState from "@/shared/ui-states/LoadingState";

import EmptyState from "@/shared/ui-states/EmptyState";

import { formatDate } from "@/shared/utils";

import { qaqcService } from "../services/qaqc.service";

import { useMirs, useWirs } from "../hooks/useQaqc";

import {
  InspectionRequest,
  MIRStatus,
  WIRStatus,
} from "../types/qaqc.types";

const MIR_STATUSES: MIRStatus[] = [
  "PENDING_INSPECTION",
  "INSPECTED",
  "APPROVED",
  "REJECTED",
  "CLOSED",
];

const WIR_STATUSES: WIRStatus[] = [
  "REQUESTED",
  "INSPECTED",
  "APPROVED",
  "REJECTED",
  "CLOSED",
];

const statusColors: Record<string, string> =
  {
    PENDING_INSPECTION:
      "bg-amber-100 text-amber-700 border-amber-200",
    REQUESTED:
      "bg-blue-100 text-blue-700 border-blue-200",
    INSPECTED:
      "bg-blue-100 text-blue-700 border-blue-200",
    APPROVED:
      "bg-emerald-100 text-emerald-700 border-emerald-200",
    REJECTED:
      "bg-red-100 text-red-700 border-red-200",
    CLOSED:
      "bg-zinc-200 text-zinc-700 border-zinc-300",
  };

type Props = {
  projectId: string;
  kind: "mir" | "wir";
};

export default function InspectionTable({
  projectId,
  kind,
}: Props) {
  const queryClient = useQueryClient();

  const mirQuery = useMirs(
    kind === "mir" ? projectId : "",
  );

  const wirQuery = useWirs(
    kind === "wir" ? projectId : "",
  );

  const { data: items = [], isLoading } =
    kind === "mir" ? mirQuery : wirQuery;

  const statusOptions =
    kind === "mir"
      ? MIR_STATUSES
      : WIR_STATUSES;

  async function handleStatusChange(
    item: InspectionRequest,
    status: string,
  ) {
    try {
      if (kind === "mir") {
        await qaqcService.updateMirStatus(
          projectId,
          item.id,
          status as MIRStatus,
        );
      } else {
        await qaqcService.updateWirStatus(
          projectId,
          item.id,
          status as WIRStatus,
        );
      }

      await queryClient.invalidateQueries({
        queryKey: ["qaqc", kind, projectId],
      });

      toast.success("Status updated");
    } catch {
      toast.error(
        "Failed to update status",
      );
    }
  }

  if (isLoading) {
    return <LoadingState />;
  }

  if (!items.length) {
    return (
      <EmptyState
        title={`No ${kind.toUpperCase()}s Yet`}
        description={
          kind === "mir"
            ? "Log material inspection requests as materials arrive on site."
            : "Log work inspection requests as construction stages complete."
        }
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
              <TableHead>Requested By</TableHead>
              <TableHead>Scheduled</TableHead>
              <TableHead>Files</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">
                  {item.requestNumber}
                </TableCell>

                <TableCell>
                  {item.title}
                </TableCell>

                <TableCell>
                  {item.requestedBy
                    ?.fullName ?? "-"}
                </TableCell>

                <TableCell>
                  {item.scheduledDate
                    ? formatDate(
                        item.scheduledDate,
                      )
                    : "-"}
                </TableCell>

                <TableCell>
                  <FilesDialog
                    title={
                      item.requestNumber
                    }
                    listUrl={`/projects/${projectId}/qaqc/${kind}/${item.id}/files`}
                    uploadUrl={`/projects/${projectId}/qaqc/${kind}/${item.id}/files`}
                    queryKey={[
                      "qaqc",
                      kind,
                      item.id,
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
                    value={item.status}
                    onValueChange={(
                      value,
                    ) =>
                      handleStatusChange(
                        item,
                        value,
                      )
                    }
                  >
                    <SelectTrigger className="h-9 w-[180px] rounded-lg">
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
                      {statusOptions.map(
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
