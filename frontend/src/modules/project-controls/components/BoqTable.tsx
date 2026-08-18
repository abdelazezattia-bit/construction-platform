"use client";

import { useMemo, useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Check, Trash2 } from "lucide-react";

import { Badge } from "@/shared/ui/badge";

import { Button } from "@/shared/ui/button";

import { Input } from "@/shared/ui/input";

import {
  Card,
  CardContent,
} from "@/shared/ui/card";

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

import { formatCurrency } from "@/shared/utils";

import { projectControlsService } from "../services/project-controls.service";

import { useBoqItems } from "../hooks/useProjectControls";

function ExecutedQuantityCell({
  projectId,
  itemId,
  value,
  unit,
}: {
  projectId: string;
  itemId: string;
  value: number;
  unit: string;
}) {
  const [editing, setEditing] =
    useState(false);

  const [quantity, setQuantity] = useState(
    String(value),
  );

  const queryClient = useQueryClient();

  async function handleSave() {
    try {
      await projectControlsService.updateBoqItem(
        projectId,
        itemId,
        {
          executedQuantity:
            Number(quantity),
        },
      );

      await queryClient.invalidateQueries({
        queryKey: ["boq-items", projectId],
      });

      await queryClient.invalidateQueries({
        queryKey: [
          "financial-report",
          projectId,
        ],
      });

      setEditing(false);

      toast.success(
        "Executed quantity updated",
      );
    } catch {
      toast.error(
        "Failed to update quantity",
      );
    }
  }

  if (!editing) {
    return (
      <button
        className="rounded-md px-2 py-1 text-left hover:bg-muted"
        onClick={() => setEditing(true)}
      >
        {value.toLocaleString()} {unit}
      </button>
    );
  }

  return (
    <div className="flex items-center gap-0.5">
      <Input
        type="number"
        value={quantity}
        onChange={(e) =>
          setQuantity(e.target.value)
        }
        className="h-8 w-12 rounded-lg px-1 text-center"
        autoFocus
      />

      <Button
        size="icon"
        className="h-8 w-8 shrink-0"
        onClick={handleSave}
      >
        <Check className="h-4 w-4" />
      </Button>
    </div>
  );
}

type Props = {
  projectId: string;
};

export default function BoqTable({
  projectId,
}: Props) {
  const queryClient = useQueryClient();

  const [locationFilter, setLocationFilter] =
    useState("all");

  const { data, isLoading } =
    useBoqItems(projectId);

  async function handleDelete(id: string) {
    try {
      await projectControlsService.removeBoqItem(
        projectId,
        id,
      );

      await queryClient.invalidateQueries({
        queryKey: ["boq-items", projectId],
      });

      toast.success("BOQ item deleted");
    } catch {
      toast.error(
        "Failed to delete BOQ item — it may already have expenses linked to it",
      );
    }
  }

  const items = useMemo(
    () => data?.items ?? [],
    [data],
  );

  const totals = data?.totals ?? {
    contractValue: 0,
    executedValue: 0,
    progressPercent: 0,
  };

  const byLocation = useMemo(
    () => data?.byLocation ?? [],
    [data],
  );

  const locations = useMemo(
    () =>
      byLocation
        .map((bucket) => bucket.location)
        .filter((loc) => loc !== "—"),
    [byLocation],
  );

  const filteredItems = useMemo(
    () =>
      locationFilter === "all"
        ? items
        : items.filter(
            (item) =>
              (item.location || "—") ===
              locationFilter,
          ),
    [items, locationFilter],
  );

  if (isLoading) {
    return <LoadingState />;
  }

  if (!items.length) {
    return (
      <EmptyState
        title="No BOQ Items Yet"
        description="Add the priced Bill of Quantities — item by item, or import it in one go from Excel — to use as the reference for direct costs and monthly productivity."
      />
    );
  }

  return (
    <div className="content-spacing">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="dashboard-card p-4">
          <p className="text-sm text-muted-foreground">
            Contract Value
          </p>

          <p className="mt-2 text-2xl font-bold">
            {formatCurrency(
              totals.contractValue,
            )}
          </p>
        </div>

        <div className="dashboard-card p-4">
          <p className="text-sm text-muted-foreground">
            Executed Value
          </p>

          <p className="mt-2 text-2xl font-bold">
            {formatCurrency(
              totals.executedValue,
            )}
          </p>
        </div>

        <div className="dashboard-card p-4">
          <p className="text-sm text-muted-foreground">
            Physical Progress
          </p>

          <p className="mt-2 text-2xl font-bold text-primary">
            {totals.progressPercent.toFixed(
              1,
            )}
            %
          </p>
        </div>
      </div>

      {byLocation.length > 1 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-muted-foreground">
            Progress by Location
          </h3>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {byLocation.map((bucket) => (
              <div
                key={bucket.location}
                className="dashboard-card p-3"
              >
                <p className="text-sm font-medium">
                  {bucket.location || "—"}
                </p>

                <div className="mt-1 flex items-baseline justify-between text-xs text-muted-foreground">
                  <span>
                    {formatCurrency(
                      bucket.executedValue,
                    )}{" "}
                    /{" "}
                    {formatCurrency(
                      bucket.contractValue,
                    )}
                  </span>

                  <span className="font-semibold text-foreground">
                    {bucket.progressPercent.toFixed(
                      1,
                    )}
                    %
                  </span>
                </div>

                {bucket.categories.length >
                  1 && (
                  <div className="mt-2 space-y-1 border-t pt-2">
                    {bucket.categories.map(
                      (cat) => (
                        <div
                          key={
                            cat.category
                          }
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="text-muted-foreground">
                            {cat.category}
                          </span>

                          <span className="font-medium">
                            {formatCurrency(
                              cat.contractValue,
                            )}
                          </span>
                        </div>
                      ),
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {locations.length > 0 && (
        <div className="dashboard-card flex items-center gap-3 p-4">
          <Select
            value={locationFilter}
            onValueChange={setLocationFilter}
          >
            <SelectTrigger className="h-10 w-full rounded-xl sm:w-[220px]">
              <SelectValue placeholder="Filter by location" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">
                All Locations
              </SelectItem>

              {locations.map((loc) => (
                <SelectItem
                  key={loc}
                  value={loc}
                >
                  {loc}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <Card className="dashboard-card">
        <CardContent className="p-0">
          <Table className="table-fixed">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[5%]">
                  Item No.
                </TableHead>
                <TableHead className="w-[10%]">
                  Location
                </TableHead>
                <TableHead className="w-[8%]">
                  Sub-Location
                </TableHead>
                <TableHead className="w-[24%]">
                  Description
                </TableHead>
                <TableHead className="w-[6%]">
                  Category
                </TableHead>
                <TableHead className="w-[5%]">
                  Unit
                </TableHead>
                <TableHead className="w-[6%]">
                  Contract Qty
                </TableHead>
                <TableHead className="w-[7%]">
                  Unit Price
                </TableHead>
                <TableHead className="w-[7%]">
                  Total Price
                </TableHead>
                <TableHead className="w-[10%]">
                  Executed Qty
                </TableHead>
                <TableHead className="w-[7%]">
                  Executed Value
                </TableHead>
                <TableHead className="w-[5%]" />
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredItems.map((item) =>
                item.isSectionHeader ? (
                  <TableRow
                    key={item.id}
                    className="bg-muted/50 hover:bg-muted/50"
                  >
                    <TableCell
                      colSpan={11}
                      className="font-semibold uppercase tracking-wide text-muted-foreground"
                    >
                      {item.description}
                      {item.location && (
                        <span className="ml-2 font-normal normal-case text-xs">
                          ({item.location})
                        </span>
                      )}
                    </TableCell>

                    <TableCell className="p-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() =>
                          handleDelete(
                            item.id,
                          )
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ) : (
                  <TableRow key={item.id}>
                    <TableCell className="break-words font-medium">
                      {item.itemNumber}
                    </TableCell>

                    <TableCell className="break-words">
                      {item.location ||
                        "—"}
                    </TableCell>

                    <TableCell className="break-words">
                      {item.subLocation ||
                        "—"}
                    </TableCell>

                    <TableCell>
                      {item.description}
                    </TableCell>

                    <TableCell>
                      {item.category ? (
                        <Badge variant="outline">
                          {item.category}
                        </Badge>
                      ) : (
                        "—"
                      )}
                    </TableCell>

                    <TableCell>
                      {item.unit}
                    </TableCell>

                    <TableCell>
                      {item.contractQuantity.toLocaleString()}
                    </TableCell>

                    <TableCell>
                      {formatCurrency(
                        item.unitPrice,
                      )}
                    </TableCell>

                    <TableCell className="font-medium">
                      {formatCurrency(
                        item.totalPrice,
                      )}
                    </TableCell>

                    <TableCell className="p-2">
                      <ExecutedQuantityCell
                        projectId={
                          projectId
                        }
                        itemId={item.id}
                        value={
                          item.executedQuantity
                        }
                        unit={item.unit}
                      />
                    </TableCell>

                    <TableCell>
                      {formatCurrency(
                        item.executedValue,
                      )}
                    </TableCell>

                    <TableCell className="p-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() =>
                          handleDelete(
                            item.id,
                          )
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ),
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
