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

import { PurchaseOrderStatus } from "../types";

const NEXT_STATUS: Record<
  PurchaseOrderStatus,
  {
    label: string;
    status: PurchaseOrderStatus;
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
      label: "Issue Order",
      status: "ISSUED",
    },
  ],
  REJECTED: [],
  ISSUED: [
    {
      label: "Mark Delivered",
      status: "DELIVERED",
    },
  ],
  DELIVERED: [
    {
      label: "Close Order",
      status: "CLOSED",
    },
  ],
  CLOSED: [],
};

type Props = {
  projectId: string;
  poId: string;
  status: PurchaseOrderStatus;
};

export default function PurchaseOrderStatusActions({
  projectId,
  poId,
  status,
}: Props) {
  const queryClient = useQueryClient();

  const options = NEXT_STATUS[status] ?? [];

  async function handleChange(
    next: PurchaseOrderStatus,
  ) {
    try {
      await procurementService.updatePurchaseOrderStatus(
        projectId,
        poId,
        next,
      );

      await queryClient.invalidateQueries({
        queryKey: ["purchase-orders", projectId],
      });

      await queryClient.invalidateQueries({
        queryKey: [
          "procurement-register",
          projectId,
        ],
      });

      await queryClient.invalidateQueries({
        queryKey: ["budget-lines", projectId],
      });

      await queryClient.invalidateQueries({
        queryKey: ["procurement-request"],
      });

      if (next === "ISSUED") {
        toast.success(
          "Order issued — amount committed to the linked Cost Control budget line",
        );
      } else {
        toast.success(
          `Order marked as ${next.replace(/_/g, " ").toLowerCase()}`,
        );
      }
    } catch {
      toast.error(
        "Failed to update order status",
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
