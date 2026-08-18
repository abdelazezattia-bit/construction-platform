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

import EmptyState from "@/shared/ui-states/EmptyState";

import FilesDialog from "@/shared/components/FilesDialog";

import { formatDate } from "@/shared/utils";

import { engineeringDocsService } from "../service";

import { Rfi } from "../types";

import AnswerRfiDialog from "./AnswerRfiDialog";

const statusColors: Record<string, string> =
  {
    OPEN: "bg-amber-100 text-amber-700 border-amber-200",
    ANSWERED:
      "bg-blue-100 text-blue-700 border-blue-200",
    CLOSED:
      "bg-zinc-200 text-zinc-700 border-zinc-300",
  };

const priorityColors: Record<string, string> =
  {
    LOW: "bg-zinc-100 text-zinc-700 border-zinc-200",
    MEDIUM:
      "bg-blue-100 text-blue-700 border-blue-200",
    HIGH: "bg-amber-100 text-amber-700 border-amber-200",
    URGENT:
      "bg-red-100 text-red-700 border-red-200",
  };

type Props = {
  projectId: string;
  rfis: Rfi[];
};

export default function RfiTable({
  projectId,
  rfis,
}: Props) {
  const queryClient = useQueryClient();

  async function handleClose(id: string) {
    try {
      await engineeringDocsService.closeRfi(
        projectId,
        id,
      );

      await queryClient.invalidateQueries({
        queryKey: ["rfis", projectId],
      });

      toast.success("RFI closed");
    } catch {
      toast.error("Failed to close RFI");
    }
  }

  if (!rfis.length) {
    return (
      <EmptyState
        title="No RFIs Yet"
        description="Submit a Request for Information when you need clarification from the consultant."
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
              <TableHead>Subject</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Asked By</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[140px]">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {rfis.map((rfi) => (
              <TableRow key={rfi.id}>
                <TableCell className="font-medium">
                  {rfi.rfiNumber}
                </TableCell>

                <TableCell>
                  {rfi.subject}
                </TableCell>

                <TableCell>
                  <Badge
                    className={
                      priorityColors[
                        rfi.priority
                      ]
                    }
                  >
                    {rfi.priority}
                  </Badge>
                </TableCell>

                <TableCell>
                  {rfi.askedBy
                    ?.fullName ?? "-"}
                </TableCell>

                <TableCell>
                  {formatDate(
                    rfi.createdAt,
                  )}
                </TableCell>

                <TableCell>
                  <Badge
                    className={
                      statusColors[
                        rfi.status
                      ]
                    }
                  >
                    {rfi.status}
                  </Badge>
                </TableCell>

                <TableCell>
                  <div className="flex items-center gap-2">
                    <AnswerRfiDialog
                      projectId={
                        projectId
                      }
                      rfi={rfi}
                    >
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 rounded-lg text-xs"
                      >
                        {rfi.status ===
                        "OPEN"
                          ? "Answer"
                          : "View"}
                      </Button>
                    </AnswerRfiDialog>

                    <FilesDialog
                      title={
                        rfi.rfiNumber
                      }
                      listUrl={`/projects/${projectId}/engineering/rfi/${rfi.id}/files`}
                      uploadUrl={`/projects/${projectId}/engineering/rfi/${rfi.id}/files`}
                      queryKey={[
                        "rfi",
                        rfi.id,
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

                    {rfi.status !==
                      "CLOSED" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 rounded-lg text-xs"
                        onClick={() =>
                          handleClose(
                            rfi.id,
                          )
                        }
                      >
                        Close
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
