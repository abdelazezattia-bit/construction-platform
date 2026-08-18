"use client";

import { useState } from "react";

import { Check } from "lucide-react";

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

import { cn } from "@/shared/utils";

import { useSuppliers } from "../hooks";

import { procurementService } from "../service";

type Props = {
  projectId: string;
  requestId: string;
  children: React.ReactNode;
};

export default function CreateRfqDialog({
  projectId,
  requestId,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [selected, setSelected] = useState<
    string[]
  >([]);

  const [dueDate, setDueDate] = useState("");

  const [notes, setNotes] = useState("");

  const { data: suppliers = [] } =
    useSuppliers();

  const queryClient = useQueryClient();

  function toggle(id: string) {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id],
    );
  }

  async function handleSubmit() {
    if (!selected.length) {
      toast.error(
        "Select at least one supplier",
      );
      return;
    }

    try {
      setLoading(true);

      await procurementService.createRfq(
        projectId,
        requestId,
        {
          supplierIds: selected,
          dueDate: dueDate
            ? new Date(
                dueDate,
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

      await queryClient.invalidateQueries({
        queryKey: [
          "procurement-requests",
          projectId,
        ],
      });

      toast.success(
        "RFQ sent to selected suppliers",
      );

      setSelected([]);
      setDueDate("");
      setNotes("");
      setOpen(false);
    } catch {
      toast.error("Failed to create RFQ");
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
            Send Request for Quotation
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>
              Suppliers ({selected.length}{" "}
              selected)
            </Label>

            <div className="max-h-52 overflow-y-auto rounded-xl border">
              {!suppliers.length ? (
                <p className="p-4 text-sm text-muted-foreground">
                  No suppliers yet. Add one
                  from the Suppliers tab
                  first.
                </p>
              ) : (
                suppliers
                  .filter(
                    (s) => s.isActive,
                  )
                  .map((supplier) => {
                    const isSelected =
                      selected.includes(
                        supplier.id,
                      );

                    return (
                      <button
                        type="button"
                        key={supplier.id}
                        onClick={() =>
                          toggle(supplier.id)
                        }
                        className={cn(
                          "flex w-full items-center justify-between border-b px-4 py-2.5 text-left text-sm last:border-b-0 hover:bg-muted/50",
                          isSelected &&
                            "bg-primary/5",
                        )}
                      >
                        <span>
                          <span className="font-medium">
                            {supplier.name}
                          </span>
                          {supplier.contactPerson && (
                            <span className="ml-2 text-muted-foreground">
                              {
                                supplier.contactPerson
                              }
                            </span>
                          )}
                        </span>

                        {isSelected && (
                          <Check className="h-4 w-4 text-primary" />
                        )}
                      </button>
                    );
                  })
              )}
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Due Date (optional)</Label>

            <Input
              type="date"
              value={dueDate}
              onChange={(e) =>
                setDueDate(e.target.value)
              }
            />
          </div>

          <div className="grid gap-2">
            <Label>Notes (optional)</Label>

            <Textarea
              value={notes}
              onChange={(e) =>
                setNotes(e.target.value)
              }
              className="min-h-[70px]"
              placeholder="Delivery terms, quality standard, quoting instructions..."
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
                ? "Sending..."
                : "Send RFQ"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
