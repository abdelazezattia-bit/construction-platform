"use client";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Trash2 } from "lucide-react";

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

import LoadingState from "@/shared/ui-states/LoadingState";

import EmptyState from "@/shared/ui-states/EmptyState";

import { formatDate } from "@/shared/utils";

import { projectControlsService } from "../services/project-controls.service";

import { useMilestones } from "../hooks/useProjectControls";

import { MilestoneStatus } from "../types/project-controls.types";

const STATUSES: MilestoneStatus[] = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "COMPLETED",
  "DELAYED",
];

const statusColors: Record<string, string> =
  {
    NOT_STARTED:
      "bg-zinc-100 text-zinc-700 border-zinc-200",
    IN_PROGRESS:
      "bg-blue-100 text-blue-700 border-blue-200",
    COMPLETED:
      "bg-emerald-100 text-emerald-700 border-emerald-200",
    DELAYED:
      "bg-red-100 text-red-700 border-red-200",
  };

type Props = {
  projectId: string;
};

export default function MilestoneTable({
  projectId,
}: Props) {
  const queryClient = useQueryClient();

  const {
    data: milestones = [],
    isLoading,
  } = useMilestones(projectId);

  async function handleStatusChange(
    id: string,
    status: string,
  ) {
    try {
      await projectControlsService.updateMilestoneStatus(
        projectId,
        id,
        status as MilestoneStatus,
        status === "COMPLETED"
          ? new Date().toISOString()
          : undefined,
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "milestones",
          projectId,
        ],
      });

      toast.success(
        "Milestone status updated",
      );
    } catch {
      toast.error(
        "Failed to update milestone",
      );
    }
  }

  async function handleDelete(
    id: string,
  ) {
    try {
      await projectControlsService.removeMilestone(
        projectId,
        id,
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "milestones",
          projectId,
        ],
      });

      toast.success(
        "Milestone deleted",
      );
    } catch {
      toast.error(
        "Failed to delete milestone",
      );
    }
  }

  if (isLoading) {
    return <LoadingState />;
  }

  if (!milestones.length) {
    return (
      <EmptyState
        title="No Milestones Yet"
        description="Plan key project milestones and track progress against dates."
      />
    );
  }

  return (
    <Card className="dashboard-card">
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>
                Planned Date
              </TableHead>
              <TableHead>
                Actual Date
              </TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[50px]" />
            </TableRow>
          </TableHeader>

          <TableBody>
            {milestones.map(
              (milestone) => {
                const isDelayed =
                  milestone.status !==
                    "COMPLETED" &&
                  new Date(
                    milestone.plannedDate,
                  ) < new Date();

                return (
                  <TableRow
                    key={milestone.id}
                  >
                    <TableCell className="font-medium">
                      {milestone.title}
                    </TableCell>

                    <TableCell
                      className={
                        isDelayed
                          ? "font-semibold text-red-600"
                          : ""
                      }
                    >
                      {formatDate(
                        milestone.plannedDate,
                      )}
                    </TableCell>

                    <TableCell>
                      {milestone.actualDate
                        ? formatDate(
                            milestone.actualDate,
                          )
                        : "-"}
                    </TableCell>

                    <TableCell>
                      <Select
                        value={
                          milestone.status
                        }
                        onValueChange={(
                          value,
                        ) =>
                          handleStatusChange(
                            milestone.id,
                            value,
                          )
                        }
                      >
                        <SelectTrigger className="h-9 w-[160px] rounded-lg">
                          <SelectValue>
                            <Badge
                              className={
                                statusColors[
                                  milestone
                                    .status
                                ]
                              }
                            >
                              {milestone.status.replace(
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
                                key={
                                  status
                                }
                                value={
                                  status
                                }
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

                    <TableCell>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() =>
                          handleDelete(
                            milestone.id,
                          )
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              },
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
