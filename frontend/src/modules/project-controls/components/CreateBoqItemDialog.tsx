"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Button } from "@/shared/ui/button";

import { Input } from "@/shared/ui/input";

import { Label } from "@/shared/ui/label";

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

import { projectControlsService } from "../services/project-controls.service";

const CATEGORIES = [
  "CIVIL",
  "STRUCTURAL",
  "MECHANICAL",
  "ELECTRICAL",
  "ARCHITECTURAL",
  "GENERAL",
];

type Props = {
  projectId: string;
  children: React.ReactNode;
};

export default function CreateBoqItemDialog({
  projectId,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [itemNumber, setItemNumber] =
    useState("");

  const [location, setLocation] =
    useState("");

  const [subLocation, setSubLocation] =
    useState("");

  const [category, setCategory] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [unit, setUnit] = useState("");

  const [
    contractQuantity,
    setContractQuantity,
  ] = useState("");

  const [unitPrice, setUnitPrice] =
    useState("");

  const [
    isSectionHeader,
    setIsSectionHeader,
  ] = useState(false);

  const queryClient = useQueryClient();

  async function handleSubmit() {
    if (!description) {
      toast.error(
        "Description is required",
      );
      return;
    }

    if (
      !isSectionHeader &&
      (!itemNumber ||
        !unit ||
        !contractQuantity ||
        !unitPrice)
    ) {
      toast.error(
        "Item number, unit, quantity and unit price are required",
      );
      return;
    }

    try {
      setLoading(true);

      await projectControlsService.createBoqItem(
        projectId,
        {
          itemNumber:
            itemNumber || undefined,
          location: location || undefined,
          subLocation:
            subLocation || undefined,
          description,
          unit: isSectionHeader
            ? undefined
            : unit,
          contractQuantity: isSectionHeader
            ? undefined
            : Number(contractQuantity),
          unitPrice: isSectionHeader
            ? undefined
            : Number(unitPrice),
          category: category || undefined,
          isSectionHeader,
        },
      );

      await queryClient.invalidateQueries({
        queryKey: ["boq-items", projectId],
      });

      toast.success(
        isSectionHeader
          ? "Section header added"
          : "BOQ item added",
      );

      setItemNumber("");
      setLocation("");
      setSubLocation("");
      setCategory("");
      setDescription("");
      setUnit("");
      setContractQuantity("");
      setUnitPrice("");
      setIsSectionHeader(false);
      setOpen(false);
    } catch {
      toast.error(
        "Failed to add BOQ item — the item number may already exist",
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
            New BOQ Item
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-input"
              checked={isSectionHeader}
              onChange={(e) =>
                setIsSectionHeader(
                  e.target.checked,
                )
              }
            />

            <span>
              This is a section header
              (e.g. &quot;Civil
              Works&quot;) — no item
              number, quantity or price,
              just a divider
            </span>
          </label>

          {!isSectionHeader && (
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Item Number</Label>

                <Input
                  value={itemNumber}
                  onChange={(e) =>
                    setItemNumber(
                      e.target.value,
                    )
                  }
                  placeholder="STR-003"
                />
              </div>

              <div className="grid gap-2">
                <Label>Unit</Label>

                <Input
                  value={unit}
                  onChange={(e) =>
                    setUnit(
                      e.target.value,
                    )
                  }
                  placeholder="m³, ton, m², LS..."
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>
                Location / Station
                (optional)
              </Label>

              <Input
                value={location}
                onChange={(e) =>
                  setLocation(
                    e.target.value,
                  )
                }
                placeholder="Station 1"
              />

              <p className="text-xs text-muted-foreground">
                Lets the same item number
                repeat per station without
                clashing.
              </p>
            </div>

            <div className="grid gap-2">
              <Label>
                Sub-Location (optional)
              </Label>

              <Input
                value={subLocation}
                onChange={(e) =>
                  setSubLocation(
                    e.target.value,
                  )
                }
                placeholder="Valve Chamber"
              />

              <p className="text-xs text-muted-foreground">
                A finer subdivision within
                the station, if you use
                one.
              </p>
            </div>
          </div>

          <div className="grid gap-2">
            <Label>
              Category (optional)
            </Label>

            <Select
              value={category || undefined}
              onValueChange={setCategory}
            >
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>

              <SelectContent>
                {CATEGORIES.map((item) => (
                  <SelectItem
                    key={item}
                    value={item}
                  >
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label>Description</Label>

            <Input
              value={description}
              onChange={(e) =>
                setDescription(
                  e.target.value,
                )
              }
              placeholder="Supply and cast RC columns grade C40"
            />
          </div>

          {!isSectionHeader && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>
                    Contract Quantity
                  </Label>

                  <Input
                    type="number"
                    value={
                      contractQuantity
                    }
                    onChange={(e) =>
                      setContractQuantity(
                        e.target.value,
                      )
                    }
                  />
                </div>

                <div className="grid gap-2">
                  <Label>Unit Price</Label>

                  <Input
                    type="number"
                    value={unitPrice}
                    onChange={(e) =>
                      setUnitPrice(
                        e.target.value,
                      )
                    }
                  />
                </div>
              </div>

              {contractQuantity &&
                unitPrice && (
                  <p className="text-sm text-muted-foreground">
                    Total Price:{" "}
                    <span className="font-medium text-foreground">
                      {(
                        Number(
                          contractQuantity,
                        ) *
                        Number(unitPrice)
                      ).toLocaleString()}
                    </span>
                  </p>
                )}
            </>
          )}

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
                ? "Adding..."
                : "Add Item"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
