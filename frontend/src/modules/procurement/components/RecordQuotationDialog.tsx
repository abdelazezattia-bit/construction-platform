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

import { procurementService } from "../service";

import { Quotation } from "../types";

type Props = {
  projectId: string;
  requestId: string;
  quotation: Quotation;
  children: React.ReactNode;
};

export default function RecordQuotationDialog({
  projectId,
  requestId,
  quotation,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [unitPrice, setUnitPrice] = useState(
    quotation.unitPrice?.toString() ?? "",
  );

  const [totalPrice, setTotalPrice] = useState(
    quotation.totalPrice?.toString() ?? "",
  );

  const [deliveryDays, setDeliveryDays] =
    useState(
      quotation.deliveryDays?.toString() ?? "",
    );

  const [validUntil, setValidUntil] = useState(
    quotation.validUntil
      ? quotation.validUntil.slice(0, 10)
      : "",
  );

  const [notes, setNotes] = useState(
    quotation.notes ?? "",
  );

  const queryClient = useQueryClient();

  async function handleSubmit() {
    if (!totalPrice) {
      toast.error(
        "Total price is required to record a quotation",
      );
      return;
    }

    try {
      setLoading(true);

      await procurementService.updateQuotation(
        projectId,
        quotation.id,
        {
          unitPrice: unitPrice
            ? Number(unitPrice)
            : undefined,
          totalPrice: Number(totalPrice),
          deliveryDays: deliveryDays
            ? Number(deliveryDays)
            : undefined,
          validUntil: validUntil
            ? new Date(
                validUntil,
              ).toISOString()
            : undefined,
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

      toast.success(
        `Quotation from ${quotation.supplier.name} recorded`,
      );

      setOpen(false);
    } catch {
      toast.error(
        "Failed to record quotation",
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
            Quotation — {quotation.supplier.name}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Unit Price (SAR)</Label>

              <Input
                type="number"
                value={unitPrice}
                onChange={(e) =>
                  setUnitPrice(e.target.value)
                }
              />
            </div>

            <div className="grid gap-2">
              <Label>Total Price (SAR)</Label>

              <Input
                type="number"
                value={totalPrice}
                onChange={(e) =>
                  setTotalPrice(e.target.value)
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>
                Delivery Time (days)
              </Label>

              <Input
                type="number"
                value={deliveryDays}
                onChange={(e) =>
                  setDeliveryDays(
                    e.target.value,
                  )
                }
              />
            </div>

            <div className="grid gap-2">
              <Label>Valid Until</Label>

              <Input
                type="date"
                value={validUntil}
                onChange={(e) =>
                  setValidUntil(
                    e.target.value,
                  )
                }
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Notes (optional)</Label>

            <Textarea
              value={notes}
              onChange={(e) =>
                setNotes(e.target.value)
              }
              className="min-h-[70px]"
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
                ? "Saving..."
                : "Save Quotation"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
