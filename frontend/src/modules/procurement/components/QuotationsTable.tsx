"use client";

import { Award, FileEdit, Paperclip } from "lucide-react";

import { Button } from "@/shared/ui/button";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table";

import FilesDialog from "@/shared/components/FilesDialog";

import { formatDate, formatCurrency, cn } from "@/shared/utils";

import { Quotation } from "../types";

import StatusBadge from "./StatusBadge";

import RecordQuotationDialog from "./RecordQuotationDialog";

import SelectQuotationDialog from "./SelectQuotationDialog";

type Props = {
  projectId: string;
  requestId: string;
  quotations: Quotation[];
  rfqClosed: boolean;
};

export default function QuotationsTable({
  projectId,
  requestId,
  quotations,
  rfqClosed,
}: Props) {
  const hasSelected = quotations.some(
    (q) => q.status === "SELECTED",
  );

  const lowestTotal = Math.min(
    ...quotations
      .filter((q) => q.totalPrice != null)
      .map((q) => q.totalPrice as number),
  );

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Supplier</TableHead>
          <TableHead>Unit Price</TableHead>
          <TableHead>Total Price</TableHead>
          <TableHead>Delivery</TableHead>
          <TableHead>Valid Until</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">
            Actions
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {quotations.map((quotation) => {
          const isBest =
            quotation.totalPrice != null &&
            quotation.totalPrice ===
              lowestTotal &&
            Number.isFinite(lowestTotal);

          return (
            <TableRow key={quotation.id}>
              <TableCell className="font-medium">
                {quotation.supplier.name}
              </TableCell>

              <TableCell>
                {formatCurrency(
                  quotation.unitPrice,
                )}
              </TableCell>

              <TableCell
                className={cn(
                  isBest &&
                    "font-semibold text-emerald-600",
                )}
              >
                {formatCurrency(
                  quotation.totalPrice,
                )}

                {isBest && " ★"}
              </TableCell>

              <TableCell>
                {quotation.deliveryDays
                  ? `${quotation.deliveryDays} days`
                  : "—"}
              </TableCell>

              <TableCell>
                {quotation.validUntil
                  ? formatDate(
                      quotation.validUntil,
                    )
                  : "—"}
              </TableCell>

              <TableCell>
                <StatusBadge
                  domain="quotation"
                  status={quotation.status}
                />
              </TableCell>

              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <FilesDialog
                    title={`${quotation.supplier.name} quotation`}
                    listUrl={`/projects/${projectId}/procurement/quotations/${quotation.id}/files`}
                    uploadUrl={`/projects/${projectId}/procurement/quotations/${quotation.id}/files`}
                    queryKey={[
                      "quotation",
                      quotation.id,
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

                  {quotation.status !==
                    "SELECTED" &&
                    quotation.status !==
                      "REJECTED" && (
                      <RecordQuotationDialog
                        projectId={projectId}
                        requestId={requestId}
                        quotation={quotation}
                      >
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                        >
                          <FileEdit className="h-4 w-4" />
                        </Button>
                      </RecordQuotationDialog>
                    )}

                  {!hasSelected &&
                    !rfqClosed &&
                    quotation.status ===
                      "RECEIVED" && (
                      <SelectQuotationDialog
                        projectId={projectId}
                        requestId={requestId}
                        quotation={quotation}
                      >
                        <Button
                          size="sm"
                          className="h-8 rounded-lg"
                        >
                          <Award className="mr-1.5 h-3.5 w-3.5" />
                          Award
                        </Button>
                      </SelectQuotationDialog>
                    )}
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
