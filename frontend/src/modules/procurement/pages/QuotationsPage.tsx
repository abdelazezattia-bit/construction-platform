"use client";

import { useMemo, useState } from "react";

import { FileEdit, Plus } from "lucide-react";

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

import LoadingState from "@/shared/ui-states/LoadingState";

import EmptyState from "@/shared/ui-states/EmptyState";

import {
  formatCurrency,
  formatDate,
} from "@/shared/utils";

import { useQuotations } from "../hooks";

import { Quotation } from "../types";

import StatusBadge from "../components/StatusBadge";

import QuotationFormDialog from "../components/QuotationFormDialog";

type Props = {
  projectId: string;
};

type FlatRow = {
  quotation: Quotation;
  itemId: string;
  description: string;
  unit?: string | null;
  quantity?: number | null;
  unitPrice?: number | null;
  totalPrice?: number | null;
};

export default function QuotationsPage({
  projectId,
}: Props) {
  const [search, setSearch] = useState("");

  const {
    data: quotations = [],
    isLoading,
  } = useQuotations(projectId);

  const rows = useMemo<FlatRow[]>(() => {
    const flat: FlatRow[] = [];

    for (const quotation of quotations) {
      if (quotation.lineItems.length) {
        for (const item of quotation.lineItems) {
          flat.push({
            quotation,
            itemId: item.id,
            description: item.description,
            unit: item.unit,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice,
          });
        }
      } else {
        // A legacy-style single-price quotation with no broken-down
        // items — still worth surfacing as one row.
        flat.push({
          quotation,
          itemId: quotation.id,
          description:
            quotation.notes ||
            "Quotation (no item breakdown)",
          unit: null,
          quantity: null,
          unitPrice: quotation.unitPrice,
          totalPrice: quotation.totalPrice,
        });
      }
    }

    return flat.sort(
      (a, b) =>
        new Date(
          b.quotation.createdAt,
        ).getTime() -
        new Date(
          a.quotation.createdAt,
        ).getTime(),
    );
  }, [quotations]);

  const filtered = useMemo(() => {
    if (!search.trim()) {
      return rows;
    }

    const needle = search.toLowerCase();

    return rows.filter(
      (row) =>
        row.description
          .toLowerCase()
          .includes(needle) ||
        row.quotation.supplier.name
          .toLowerCase()
          .includes(needle) ||
        row.quotation.quotationNumber
          ?.toLowerCase()
          .includes(needle),
    );
  }, [rows, search]);

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div className="content-spacing">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Every material that has received a
            price quote — searchable across all
            suppliers and quotations, whether
            or not they went through a formal
            RFQ.
          </p>
        </div>

        <QuotationFormDialog
          projectId={projectId}
        >
          <Button className="h-11 shrink-0 rounded-xl px-5">
            <Plus className="mr-2 h-4 w-4" />
            New Quotation
          </Button>
        </QuotationFormDialog>
      </div>

      <div className="dashboard-card p-4">
        <Input
          placeholder="Search by material, supplier, or quotation number..."
          className="h-11 rounded-xl"
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />
      </div>

      {!filtered.length ? (
        <EmptyState
          title="No Quotations Yet"
          description="Log a quotation as soon as it comes in — upload the PDF to auto-fill it, or enter it manually — and every priced material builds up into a searchable database here."
        />
      ) : (
        <Card className="dashboard-card">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      Material
                    </TableHead>
                    <TableHead>
                      Unit
                    </TableHead>
                    <TableHead>
                      Qty
                    </TableHead>
                    <TableHead>
                      Unit Price
                    </TableHead>
                    <TableHead>
                      Total
                    </TableHead>
                    <TableHead>
                      Supplier
                    </TableHead>
                    <TableHead>
                      Quotation #
                    </TableHead>
                    <TableHead>
                      Date
                    </TableHead>
                    <TableHead>
                      Status
                    </TableHead>
                    <TableHead className="text-right">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {filtered.map((row) => (
                    <TableRow
                      key={row.itemId}
                    >
                      <TableCell className="max-w-[260px] font-medium">
                        {row.description}
                      </TableCell>

                      <TableCell>
                        {row.unit || "—"}
                      </TableCell>

                      <TableCell>
                        {row.quantity ?? "—"}
                      </TableCell>

                      <TableCell>
                        {formatCurrency(
                          row.unitPrice,
                        )}
                      </TableCell>

                      <TableCell className="font-semibold">
                        {formatCurrency(
                          row.totalPrice,
                        )}
                      </TableCell>

                      <TableCell>
                        {
                          row.quotation
                            .supplier.name
                        }
                      </TableCell>

                      <TableCell>
                        {row.quotation
                          .quotationNumber ||
                          "—"}
                      </TableCell>

                      <TableCell>
                        {row.quotation
                          .quotationDate
                          ? formatDate(
                              row.quotation
                                .quotationDate,
                            )
                          : formatDate(
                              row.quotation
                                .createdAt,
                            )}
                      </TableCell>

                      <TableCell>
                        <StatusBadge
                          domain="quotation"
                          status={
                            row.quotation
                              .status
                          }
                        />
                      </TableCell>

                      <TableCell className="text-right">
                        <QuotationFormDialog
                          projectId={
                            projectId
                          }
                          quotation={
                            row.quotation
                          }
                        >
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                          >
                            <FileEdit className="h-4 w-4" />
                          </Button>
                        </QuotationFormDialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
