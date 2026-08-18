"use client";

import { useState } from "react";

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

import EmptyState from "@/shared/ui-states/EmptyState";

import { Paperclip } from "lucide-react";

import { Badge } from "@/shared/ui/badge";

import { Button } from "@/shared/ui/button";

import FilesDialog from "@/shared/components/FilesDialog";

import { formatDate, formatCurrency } from "@/shared/utils";

import { COST_CLASSIFICATION_COLORS } from "@/modules/project-controls/constants";

import { PurchaseOrder } from "../types";

import StatusBadge from "./StatusBadge";

import PurchaseOrderStatusActions from "./PurchaseOrderStatusActions";

type Props = {
  projectId: string;
  purchaseOrders: PurchaseOrder[];
  hideSearch?: boolean;
};

export default function PurchaseOrderTable({
  projectId,
  purchaseOrders,
  hideSearch,
}: Props) {
  const [search, setSearch] = useState("");

  const filtered = purchaseOrders.filter(
    (po) =>
      !search ||
      po.poNumber
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      po.supplier.name
        .toLowerCase()
        .includes(search.toLowerCase()),
  );

  return (
    <div className="content-spacing">
      {!hideSearch && (
        <div className="dashboard-card p-4">
          <Input
            placeholder="Search by PO number or supplier..."
            className="h-11 rounded-xl"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />
        </div>
      )}

      {!filtered.length ? (
        <EmptyState
          title="No Purchase Orders Yet"
          description="Award a quotation from a procurement request, or create a direct order below."
        />
      ) : (
        <Card className="dashboard-card">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>PO No.</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Request</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>
                    Budget Line
                  </TableHead>
                  <TableHead>
                    Expected Delivery
                  </TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filtered.map((po) => (
                  <TableRow key={po.id}>
                    <TableCell className="font-medium">
                      {po.poNumber}
                    </TableCell>

                    <TableCell>
                      {po.supplier.name}
                    </TableCell>

                    <TableCell>
                      {po.procurementRequest
                        ?.requestNumber ?? "—"}
                    </TableCell>

                    <TableCell className="font-medium">
                      {formatCurrency(
                        po.totalAmount,
                      )}
                    </TableCell>

                    <TableCell>
                      {(() => {
                        const budgetLine =
                          po.budgetLine;

                        if (!budgetLine) {
                          return "—";
                        }

                        const classification =
                          budgetLine.costClassification;

                        return (
                          <div className="flex items-center gap-2">
                            <Badge
                              className={
                                COST_CLASSIFICATION_COLORS[
                                  classification
                                ]
                              }
                            >
                              {classification ===
                              "DIRECT"
                                ? "Direct"
                                : classification ===
                                    "INDIRECT"
                                  ? "Indirect"
                                  : "HO"}
                            </Badge>

                            <span className="text-sm">
                              {
                                budgetLine.description
                              }
                            </span>
                          </div>
                        );
                      })()}
                    </TableCell>

                    <TableCell>
                      {po.expectedDeliveryDate
                        ? formatDate(
                            po.expectedDeliveryDate,
                          )
                        : "—"}
                    </TableCell>

                    <TableCell>
                      <StatusBadge
                        domain="purchaseOrder"
                        status={po.status}
                      />
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <FilesDialog
                          title={
                            po.poNumber
                          }
                          listUrl={`/projects/${projectId}/procurement/purchase-orders/${po.id}/files`}
                          uploadUrl={`/projects/${projectId}/procurement/purchase-orders/${po.id}/files`}
                          queryKey={[
                            "purchase-order",
                            po.id,
                          ]}
                          defaultPurpose="REFERENCE"
                        >
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                          >
                            <Paperclip className="h-4 w-4" />
                          </Button>
                        </FilesDialog>

                        <PurchaseOrderStatusActions
                          projectId={
                            projectId
                          }
                          poId={po.id}
                          status={po.status}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
