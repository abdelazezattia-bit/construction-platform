"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Button } from "@/shared/ui/button";

import { Input } from "@/shared/ui/input";

import { Label } from "@/shared/ui/label";

import { Textarea } from "@/shared/ui/textarea";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";

import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

import { formatCurrency } from "@/shared/utils";

import { useBudgetLines } from "@/modules/project-controls/hooks/useProjectControls";

import { procurementService } from "../service";

import { Quotation } from "../types";

import BudgetLineOptions from "./BudgetLineOptions";

type Props = {
  projectId: string;
  requestId: string;
  quotation: Quotation;
  children: React.ReactNode;
};

export default function SelectQuotationDialog({
  projectId,
  requestId,
  quotation,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [
    expectedDeliveryDate,
    setExpectedDeliveryDate,
  ] = useState("");

  const [budgetLineId, setBudgetLineId] =
    useState("");

  const [notes, setNotes] = useState("");

  const { data: budgetData } = useBudgetLines(
    projectId,
  );

  const queryClient = useQueryClient();

  async function handleSubmit() {
    try {
      setLoading(true);

      await procurementService.selectQuotation(
        projectId,
        quotation.id,
        {
          expectedDeliveryDate:
            expectedDeliveryDate
              ? new Date(
                  expectedDeliveryDate,
                ).toISOString()
              : undefined,
          budgetLineId:
            budgetLineId || undefined,
          notes: notes || undefined,
        },
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "procurement-request",
          projectId,
          requestId,
        ],
      });

      await queryClient.invalidateQueries({
        queryKey: [
          "procurement-requests",
          projectId,
        ],
      });

      await queryClient.invalidateQueries({
        queryKey: ["purchase-orders", projectId],
      });

      await queryClient.invalidateQueries({
        queryKey: [
          "procurement-register",
          projectId,
        ],
      });

      toast.success(
        `${quotation.supplier.name} selected — purchase order created`,
      );

      setOpen(false);
    } catch {
      toast.error(
        "Failed to select this quotation",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>

      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            Award to {quotation.supplier.name}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <p className="rounded-xl bg-muted/60 p-3 text-sm text-muted-foreground">
            This creates a purchase order for{" "}
            <span className="font-semibold text-foreground">
              {formatCurrency(
                quotation.totalPrice,
              )}
            </span>{" "}
            and marks every other quotation on
            this RFQ as rejected.
          </p>

          <div className="grid gap-2">
            <Label>
              Expected Delivery Date
            </Label>

            <Input
              type="date"
              value={expectedDeliveryDate}
              onChange={(e) =>
                setExpectedDeliveryDate(
                  e.target.value,
                )
              }
            />
          </div>

          <div className="grid gap-2">
            <Label>
              Cost Control Budget Line
              (optional)
            </Label>

            <Select
              value={budgetLineId || undefined}
              onValueChange={setBudgetLineId}
            >
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Link to a budget line..." />
              </SelectTrigger>

              <SelectContent>
                <BudgetLineOptions
                  lines={
                    budgetData?.lines ?? []
                  }
                />
              </SelectContent>
            </Select>

            <p className="text-xs text-muted-foreground">
              When this order is issued, its
              amount is committed as actual
              cost against the linked budget
              line in Cost Control.
            </p>
          </div>

          <div className="grid gap-2">
            <Label>Notes (optional)</Label>

            <Textarea
              value={notes}
              onChange={(e) =>
                setNotes(e.target.value)
              }
              className="min-h-[60px]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>

            <Button
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading
                ? "Creating PO..."
                : "Award & Create PO"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
