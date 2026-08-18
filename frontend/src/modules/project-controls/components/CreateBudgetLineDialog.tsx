"use client";

import { useMemo, useState } from "react";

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

import { cn, formatCurrency } from "@/shared/utils";

import { projectControlsService } from "../services/project-controls.service";

import { useBoqItems } from "../hooks/useProjectControls";

import {
  BoqItem,
  CostClassification,
  HeadOfficeCostCategory,
  IndirectCostCategory,
} from "../types/project-controls.types";

import {
  COST_CLASSIFICATION_HINTS,
  COST_CLASSIFICATION_LABELS,
  HEAD_OFFICE_CATEGORY_LABELS,
  INDIRECT_CATEGORY_LABELS,
} from "../constants";

const CLASSIFICATIONS: CostClassification[] = [
  "DIRECT",
  "INDIRECT",
  "HEAD_OFFICE",
];

// Sub-location only means something for civil works — a valve
// chamber, a dry well and so on within one station. Mechanical and
// electrical scopes are priced against the whole station, not a
// specific room, so that filter step is skipped for them.
const SUB_LOCATION_CATEGORY = "CIVIL";

type Props = {
  projectId: string;
  children: React.ReactNode;
};

export default function CreateBudgetLineDialog({
  projectId,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [classification, setClassification] =
    useState<CostClassification>("DIRECT");

  // The BOQ item is found by narrowing down four steps rather than
  // picking out of one dropdown with hundreds of entries — a
  // project with several stations and a couple hundred line items
  // makes a single flat list impractical to search.
  const [filterLocation, setFilterLocation] =
    useState("");

  const [filterCategory, setFilterCategory] =
    useState("");

  const [
    filterSubLocation,
    setFilterSubLocation,
  ] = useState("");

  const [boqItemId, setBoqItemId] =
    useState("");

  const [indirectCategory, setIndirectCategory] =
    useState<IndirectCostCategory | "">("");

  const [
    headOfficeCategory,
    setHeadOfficeCategory,
  ] = useState<HeadOfficeCostCategory | "">(
    "",
  );

  const [description, setDescription] =
    useState("");

  const [budgetedAmount, setBudgetedAmount] =
    useState("");

  const queryClient = useQueryClient();

  const { data: boqData } =
    useBoqItems(projectId);

  // Section headers ("SECTION A: CIVIL WORKS") carry no cost of
  // their own — they're never a valid thing to charge an expense
  // against, so they're filtered out before anything else here.
  const costedItems = useMemo(
    () =>
      (boqData?.items ?? []).filter(
        (item) => !item.isSectionHeader,
      ),
    [boqData],
  );

  const locations = useMemo(() => {
    const set = new Set(
      costedItems
        .map((item) => item.location)
        .filter(Boolean),
    );

    return Array.from(set).sort();
  }, [costedItems]);

  const categories = useMemo(() => {
    if (!filterLocation) return [];

    const set = new Set(
      costedItems
        .filter(
          (item) =>
            item.location ===
            filterLocation,
        )
        .map((item) => item.category)
        .filter(
          (value): value is string =>
            Boolean(value),
        ),
    );

    return Array.from(set).sort();
  }, [costedItems, filterLocation]);

  const needsSubLocation =
    filterCategory ===
    SUB_LOCATION_CATEGORY;

  const subLocations = useMemo(() => {
    if (!filterLocation || !needsSubLocation)
      return [];

    const set = new Set(
      costedItems
        .filter(
          (item) =>
            item.location ===
              filterLocation &&
            item.category ===
              filterCategory,
        )
        .map((item) => item.subLocation)
        .filter(Boolean),
    );

    return Array.from(set).sort();
  }, [
    costedItems,
    filterLocation,
    filterCategory,
    needsSubLocation,
  ]);

  const matchingItems = useMemo(() => {
    if (!filterLocation || !filterCategory)
      return [];

    if (
      needsSubLocation &&
      !filterSubLocation
    ) {
      return [];
    }

    return costedItems.filter((item) => {
      if (item.location !== filterLocation)
        return false;
      if (item.category !== filterCategory)
        return false;

      if (needsSubLocation) {
        return (
          item.subLocation ===
          filterSubLocation
        );
      }

      return true;
    });
  }, [
    costedItems,
    filterLocation,
    filterCategory,
    filterSubLocation,
    needsSubLocation,
  ]);

  const selectedItem: BoqItem | undefined =
    matchingItems.find(
      (item) => item.id === boqItemId,
    );

  function handleLocationChange(
    value: string,
  ) {
    setFilterLocation(value);
    setFilterCategory("");
    setFilterSubLocation("");
    setBoqItemId("");
  }

  function handleCategoryChange(
    value: string,
  ) {
    setFilterCategory(value);
    setFilterSubLocation("");
    setBoqItemId("");
  }

  function handleSubLocationChange(
    value: string,
  ) {
    setFilterSubLocation(value);
    setBoqItemId("");
  }

  function resetForm() {
    setClassification("DIRECT");
    setFilterLocation("");
    setFilterCategory("");
    setFilterSubLocation("");
    setBoqItemId("");
    setIndirectCategory("");
    setHeadOfficeCategory("");
    setDescription("");
    setBudgetedAmount("");
  }

  async function handleSubmit() {
    if (!description || !budgetedAmount) {
      toast.error(
        "Description and budgeted amount are required",
      );
      return;
    }

    if (
      classification === "DIRECT" &&
      !boqItemId
    ) {
      toast.error(
        "Select the BOQ item this cost is charged against",
      );
      return;
    }

    if (
      classification === "INDIRECT" &&
      !indirectCategory
    ) {
      toast.error(
        "Select an indirect cost category",
      );
      return;
    }

    if (
      classification === "HEAD_OFFICE" &&
      !headOfficeCategory
    ) {
      toast.error(
        "Select a head office cost category",
      );
      return;
    }

    try {
      setLoading(true);

      await projectControlsService.createBudgetLine(
        projectId,
        {
          costClassification: classification,
          boqItemId:
            classification === "DIRECT"
              ? boqItemId
              : undefined,
          indirectCategory:
            classification === "INDIRECT"
              ? (indirectCategory as IndirectCostCategory)
              : undefined,
          headOfficeCategory:
            classification === "HEAD_OFFICE"
              ? (headOfficeCategory as HeadOfficeCostCategory)
              : undefined,
          description,
          budgetedAmount: Number(
            budgetedAmount,
          ),
        },
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "budget-lines",
          projectId,
        ],
      });

      toast.success("Expense line added");

      resetForm();

      setOpen(false);
    } catch {
      toast.error(
        "Failed to add expense line",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);

        if (!value) {
          resetForm();
        }
      }}
    >
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            New Expense
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>Cost Classification</Label>

            <div className="grid grid-cols-3 gap-2">
              {CLASSIFICATIONS.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() =>
                    setClassification(item)
                  }
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors",
                    classification === item
                      ? "border-primary bg-primary/5 text-primary"
                      : "text-muted-foreground hover:bg-muted/50",
                  )}
                >
                  {
                    COST_CLASSIFICATION_LABELS[
                      item
                    ]
                  }
                </button>
              ))}
            </div>

            <p className="text-xs text-muted-foreground">
              {
                COST_CLASSIFICATION_HINTS[
                  classification
                ]
              }
            </p>
          </div>

          {classification === "DIRECT" && (
            <div className="grid gap-3 rounded-2xl border bg-muted/20 p-3">
              <p className="text-xs font-medium text-muted-foreground">
                Find the BOQ item — narrow it
                down step by step
              </p>

              <div className="grid gap-2">
                <Label>1. Location</Label>

                <Select
                  value={
                    filterLocation ||
                    undefined
                  }
                  onValueChange={
                    handleLocationChange
                  }
                >
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue placeholder="Select station / location..." />
                  </SelectTrigger>

                  <SelectContent>
                    {!locations.length ? (
                      <p className="p-3 text-xs text-muted-foreground">
                        No BOQ items yet —
                        add them from the
                        Bill of Quantities
                        tab first.
                      </p>
                    ) : (
                      locations.map(
                        (loc) => (
                          <SelectItem
                            key={loc}
                            value={loc}
                          >
                            {loc || "—"}
                          </SelectItem>
                        ),
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>

              {filterLocation && (
                <div className="grid gap-2">
                  <Label>
                    2. Category
                  </Label>

                  <Select
                    value={
                      filterCategory ||
                      undefined
                    }
                    onValueChange={
                      handleCategoryChange
                    }
                  >
                    <SelectTrigger className="h-10 rounded-xl">
                      <SelectValue placeholder="Civil, mechanical, electrical..." />
                    </SelectTrigger>

                    <SelectContent>
                      {categories.map(
                        (cat) => (
                          <SelectItem
                            key={cat}
                            value={cat}
                          >
                            {cat}
                          </SelectItem>
                        ),
                      )}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {filterLocation &&
                needsSubLocation && (
                  <div className="grid gap-2">
                    <Label>
                      3. Sub-Location
                    </Label>

                    <Select
                      value={
                        filterSubLocation ||
                        undefined
                      }
                      onValueChange={
                        handleSubLocationChange
                      }
                    >
                      <SelectTrigger className="h-10 rounded-xl">
                        <SelectValue placeholder="Valve chamber, entry, sump..." />
                      </SelectTrigger>

                      <SelectContent>
                        {!subLocations.length ? (
                          <p className="p-3 text-xs text-muted-foreground">
                            No sub-locations
                            recorded for this
                            station/category.
                          </p>
                        ) : (
                          subLocations.map(
                            (sub) => (
                              <SelectItem
                                key={sub}
                                value={sub}
                              >
                                {sub}
                              </SelectItem>
                            ),
                          )
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                )}

              {filterLocation &&
                filterCategory &&
                (!needsSubLocation ||
                  filterSubLocation) && (
                  <div className="grid gap-2">
                    <Label>
                      {needsSubLocation
                        ? "4."
                        : "3."}{" "}
                      Item Number
                    </Label>

                    <Select
                      value={
                        boqItemId ||
                        undefined
                      }
                      onValueChange={
                        setBoqItemId
                      }
                    >
                      <SelectTrigger className="h-10 rounded-xl">
                        <SelectValue placeholder="Select item number..." />
                      </SelectTrigger>

                      <SelectContent>
                        {!matchingItems.length ? (
                          <p className="p-3 text-xs text-muted-foreground">
                            No items match
                            this combination.
                          </p>
                        ) : (
                          matchingItems.map(
                            (item) => (
                              <SelectItem
                                key={
                                  item.id
                                }
                                value={
                                  item.id
                                }
                              >
                                {
                                  item.itemNumber
                                }{" "}
                                —{" "}
                                {item.description.slice(
                                  0,
                                  50,
                                )}
                                {item
                                  .description
                                  .length >
                                50
                                  ? "…"
                                  : ""}
                              </SelectItem>
                            ),
                          )
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                )}

              {selectedItem && (
                <div className="rounded-xl border bg-background p-3 text-xs">
                  <p className="text-muted-foreground">
                    {
                      selectedItem.description
                    }
                  </p>

                  <div className="mt-2 flex items-center justify-between font-medium">
                    <span>
                      Contract Value
                    </span>
                    <span>
                      {formatCurrency(
                        selectedItem.totalPrice,
                      )}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {classification === "INDIRECT" && (
            <div className="grid gap-2">
              <Label>
                Indirect Cost Category
              </Label>

              <Select
                value={
                  indirectCategory ||
                  undefined
                }
                onValueChange={(value) =>
                  setIndirectCategory(
                    value as IndirectCostCategory,
                  )
                }
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>

                <SelectContent>
                  {Object.entries(
                    INDIRECT_CATEGORY_LABELS,
                  ).map(([value, label]) => (
                    <SelectItem
                      key={value}
                      value={value}
                    >
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {classification === "HEAD_OFFICE" && (
            <div className="grid gap-2">
              <Label>
                Head Office Cost Category
              </Label>

              <Select
                value={
                  headOfficeCategory ||
                  undefined
                }
                onValueChange={(value) =>
                  setHeadOfficeCategory(
                    value as HeadOfficeCostCategory,
                  )
                }
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>

                <SelectContent>
                  {Object.entries(
                    HEAD_OFFICE_CATEGORY_LABELS,
                  ).map(([value, label]) => (
                    <SelectItem
                      key={value}
                      value={value}
                    >
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="grid gap-2">
            <Label>
              Expense Description
            </Label>

            <Textarea
              value={description}
              onChange={(e) =>
                setDescription(
                  e.target.value,
                )
              }
              placeholder="e.g. Invoice #4021 — Concrete supply, July batch"
              className="min-h-[70px]"
            />
          </div>

          <div className="grid gap-2">
            <Label>Budgeted Amount</Label>

            <Input
              type="number"
              value={budgetedAmount}
              onChange={(e) =>
                setBudgetedAmount(
                  e.target.value,
                )
              }
              placeholder="120000"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => {
                setOpen(false);
                resetForm();
              }}
            >
              Cancel
            </Button>

            <Button
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading
                ? "Adding..."
                : "Add"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
