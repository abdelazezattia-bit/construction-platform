"use client";

import { MoreHorizontal } from "lucide-react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Button } from "@/shared/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

import { procurementService } from "../service";

import {
  ProcurementRequestStatus,
} from "../types";

const NEXT_STATUS: Record<
  ProcurementRequestStatus,
  {
    label: string;
    status: ProcurementRequestStatus;
  }[]
> = {
  DRAFT: [
    {
      label: "Submit for Approval",
      status: "PENDING_APPROVAL",
    },
  ],
  PENDING_APPROVAL: [
    {
      label: "Approve",
      status: "APPROVED",
    },
    {
      label: "Reject",
      status: "REJECTED",
    },
  ],
  APPROVED: [
    {
      label: "Close Request",
      status: "CLOSED",
    },
  ],
  REJECTED: [],
  RFQ_IN_PROGRESS: [],
  ORDERED: [
    {
      label: "Close Request",
      status: "CLOSED",
    },
  ],
  CLOSED: [],
};

type Props = {
  projectId: string;
  requestId: string;
  status: ProcurementRequestStatus;
};

export default function RequestStatusActions({
  projectId,
  requestId,
  status,
}: Props) {
  const queryClient = useQueryClient();

  const options = NEXT_STATUS[status] ?? [];

  async function handleChange(
    next: ProcurementRequestStatus,
  ) {
    try {
      await procurementService.updateRequestStatus(
        projectId,
        requestId,
        next,
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "procurement-requests",
          projectId,
        ],
      });

      await queryClient.invalidateQueries({
        queryKey: [
          "procurement-request",
          projectId,
          requestId,
        ],
      });

      await queryClient.invalidateQueries({
        queryKey: [
          "procurement-register",
          projectId,
        ],
      });

      toast.success(
        `Request marked as ${next.replace(/_/g, " ").toLowerCase()}`,
      );
    } catch {
      toast.error(
        "Failed to update request status",
      );
    }
  }

  if (!options.length) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8"
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        {options.map((option) => (
          <DropdownMenuItem
            key={option.status}
            onClick={() =>
              handleChange(option.status)
            }
          >
            {option.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
