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
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

import { useBudgetLines } from "@/modules/project-controls/hooks/useProjectControls";

import { useSuppliers } from "../hooks";

import { procurementService } from "../service";

import BudgetLineOptions from "./BudgetLineOptions";

type Props = {
  projectId: string;
  children: React.ReactNode;
};

export default function CreatePurchaseOrderDialog({
  projectId,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [supplierId, setSupplierId] =
    useState("");

  const [totalAmount, setTotalAmount] =
    useState("");

  const [budgetLineId, setBudgetLineId] =
    useState("");

  const [
    expectedDeliveryDate,
    setExpectedDeliveryDate,
  ] = useState("");

  const [notes, setNotes] = useState("");

  const { data: suppliers = [] } =
    useSuppliers();

  const { data: budgetData } = useBudgetLines(
    projectId,
  );

  const queryClient = useQueryClient();

  async function handleSubmit() {
    if (!supplierId || !totalAmount) {
      toast.error(
        "Supplier and total amount are required",
      );
      return;
    }

    try {
      setLoading(true);

      await procurementService.createPurchaseOrder(
        projectId,
        {
          supplierId,
          totalAmount: Number(totalAmount),
          budgetLineId:
            budgetLineId || undefined,
          expectedDeliveryDate:
            expectedDeliveryDate
              ? new Date(
                  expectedDeliveryDate,
                ).toISOString()
              : undefined,
          notes: notes || undefined,
        },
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

      toast.success("Purchase order created");

      setSupplierId("");
      setTotalAmount("");
      setBudgetLineId("");
      setExpectedDeliveryDate("");
      setNotes("");
      setOpen(false);
    } catch {
      toast.error(
        "Failed to create purchase order",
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

      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            New Purchase Order
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <p className="rounded-xl bg-muted/60 p-3 text-xs text-muted-foreground">
            Use this for direct orders that
            did not go through an RFQ. Orders
            awarded from a quotation are
            created automatically.
          </p>

          <div className="grid gap-2">
            <Label>Supplier</Label>

            <Select
              value={supplierId || undefined}
              onValueChange={setSupplierId}
            >
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Select supplier" />
              </SelectTrigger>

              <SelectContent>
                {suppliers
                  .filter((s) => s.isActive)
                  .map((supplier) => (
                    <SelectItem
                      key={supplier.id}
                      value={supplier.id}
                    >
                      {supplier.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Total Amount (SAR)</Label>

              <Input
                type="number"
                value={totalAmount}
                onChange={(e) =>
                  setTotalAmount(
                    e.target.value,
                  )
                }
              />
            </div>

            <div className="grid gap-2">
              <Label>
                Expected Delivery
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
                ? "Creating..."
                : "Create Order"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
