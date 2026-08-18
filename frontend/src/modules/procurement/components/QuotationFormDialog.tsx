"use client";

import { useRef, useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import {
  FileUp,
  Plus,
  Trash2,
} from "lucide-react";

import { Badge } from "@/shared/ui/badge";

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

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table";

import { formatCurrency } from "@/shared/utils";

import { getErrorMessage } from "@/shared/utils/get-error-message";

import { useSuppliers } from "../hooks";

import { procurementService } from "../service";

import {
  Quotation,
  QuotationLineItemInput,
} from "../types";

type EditableLineItem =
  QuotationLineItemInput & { key: string };

let keySeq = 0;

function newRow(
  seed?: Partial<QuotationLineItemInput>,
): EditableLineItem {
  keySeq += 1;

  return {
    key: `row-${keySeq}`,
    description: seed?.description ?? "",
    unit: seed?.unit,
    quantity: seed?.quantity,
    unitPrice: seed?.unitPrice,
    totalPrice: seed?.totalPrice,
  };
}

function rowsFromQuotation(
  quotation?: Quotation,
): EditableLineItem[] {
  if (!quotation || !quotation.lineItems.length) {
    return [newRow()];
  }

  return quotation.lineItems.map((item) =>
    newRow({
      description: item.description,
      unit: item.unit ?? undefined,
      quantity: item.quantity ?? undefined,
      unitPrice: item.unitPrice ?? undefined,
      totalPrice: item.totalPrice ?? undefined,
    }),
  );
}

type Props = {
  projectId: string;
  quotation?: Quotation;
  children: React.ReactNode;
};

export default function QuotationFormDialog({
  projectId,
  quotation,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>

      <DialogContent className="max-w-3xl rounded-2xl max-h-[90vh] overflow-y-auto">
        {/* Re-key on open so local state is re-seeded fresh from
            `quotation` every time the dialog is reopened. */}
        <QuotationForm
          key={String(open)}
          projectId={projectId}
          quotation={quotation}
          onClose={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function QuotationForm({
  projectId,
  quotation,
  onClose,
}: {
  projectId: string;
  quotation?: Quotation;
  onClose: () => void;
}) {
  const isEdit = !!quotation;

  const [loading, setLoading] =
    useState(false);

  const [extracting, setExtracting] =
    useState(false);

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const [supplierId, setSupplierId] =
    useState(quotation?.supplierId ?? "");

  const [
    quotationNumber,
    setQuotationNumber,
  ] = useState(
    quotation?.quotationNumber ?? "",
  );

  const [quotationDate, setQuotationDate] =
    useState(
      quotation?.quotationDate
        ? quotation.quotationDate.slice(0, 10)
        : "",
    );

  const [validUntil, setValidUntil] = useState(
    quotation?.validUntil
      ? quotation.validUntil.slice(0, 10)
      : "",
  );

  const [deliveryDays, setDeliveryDays] =
    useState(
      quotation?.deliveryDays?.toString() ?? "",
    );

  const [notes, setNotes] = useState(
    quotation?.notes ?? "",
  );

  const [rows, setRows] = useState<
    EditableLineItem[]
  >(() => rowsFromQuotation(quotation));

  const { data: suppliers = [] } =
    useSuppliers(true);

  const queryClient = useQueryClient();

  function updateRow(
    key: string,
    patch: Partial<QuotationLineItemInput>,
  ) {
    setRows((prev) =>
      prev.map((row) => {
        if (row.key !== key) {
          return row;
        }

        const next = { ...row, ...patch };

        // Keep the total in sync when both quantity and unit price
        // are known and the user hasn't typed a total of their own
        // for this edit.
        if (
          patch.quantity !== undefined ||
          patch.unitPrice !== undefined
        ) {
          if (
            next.quantity !== undefined &&
            next.unitPrice !== undefined
          ) {
            next.totalPrice =
              next.quantity *
              next.unitPrice;
          }
        }

        return next;
      }),
    );
  }

  function removeRow(key: string) {
    setRows((prev) =>
      prev.length === 1
        ? prev
        : prev.filter((r) => r.key !== key),
    );
  }

  async function handlePdfSelected(
    file: File,
  ) {
    try {
      setExtracting(true);

      const draft =
        await procurementService.extractQuotationPdf(
          projectId,
          file,
        );

      if (
        draft.matchedSupplierId &&
        !supplierId
      ) {
        setSupplierId(
          draft.matchedSupplierId,
        );
      }

      if (
        draft.quotationNumber &&
        !quotationNumber
      ) {
        setQuotationNumber(
          draft.quotationNumber,
        );
      }

      if (
        draft.quotationDate &&
        !quotationDate
      ) {
        setQuotationDate(
          draft.quotationDate.slice(0, 10),
        );
      }

      if (draft.validUntil && !validUntil) {
        setValidUntil(
          draft.validUntil.slice(0, 10),
        );
      }

      if (
        draft.deliveryDays !== undefined &&
        !deliveryDays
      ) {
        setDeliveryDays(
          String(draft.deliveryDays),
        );
      }

      if (draft.lineItems.length) {
        setRows((prev) => {
          const withoutBlankSeed =
            prev.length === 1 &&
            !prev[0].description
              ? []
              : prev;

          return [
            ...withoutBlankSeed,
            ...draft.lineItems.map((item) =>
              newRow(item),
            ),
          ];
        });

        toast.success(
          `Pulled ${draft.lineItems.length} item(s) from the PDF — review before saving`,
        );
      } else {
        toast.info(
          !draft.supplierNameGuess &&
            !draft.quotationNumber
            ? "Couldn't read this PDF's text — it may be a scanned image. Enter the quotation manually."
            : "Header details were found, but no material rows were detected — add the items manually.",
        );
      }

      if (
        draft.supplierNameGuess &&
        !draft.matchedSupplierId
      ) {
        toast.info(
          `Detected supplier name "${draft.supplierNameGuess}" — no matching record, please pick it manually.`,
        );
      }
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to read this PDF",
        ),
      );
    } finally {
      setExtracting(false);
    }
  }

  async function handleSubmit() {
    if (!supplierId) {
      toast.error("Choose a supplier");
      return;
    }

    const lineItems = rows
      .filter((r) => r.description.trim())
      .map(
        ({
          description,
          unit,
          quantity,
          unitPrice,
          totalPrice,
        }) => ({
          description: description.trim(),
          unit: unit || undefined,
          quantity,
          unitPrice,
          totalPrice,
        }),
      );

    try {
      setLoading(true);

      const payload = {
        supplierId,
        quotationNumber:
          quotationNumber || undefined,
        quotationDate:
          quotationDate
            ? new Date(
                quotationDate,
              ).toISOString()
            : undefined,
        validUntil: validUntil
          ? new Date(
              validUntil,
            ).toISOString()
          : undefined,
        deliveryDays: deliveryDays
          ? Number(deliveryDays)
          : undefined,
        notes: notes || undefined,
        lineItems,
      };

      if (isEdit) {
        await procurementService.updateQuotation(
          projectId,
          quotation.id,
          payload,
        );
      } else {
        await procurementService.createQuotation(
          projectId,
          payload,
        );
      }

      await queryClient.invalidateQueries({
        queryKey: ["quotations", projectId],
      });

      toast.success(
        isEdit
          ? "Quotation updated"
          : "Quotation added",
      );

      onClose();
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          isEdit
            ? "Failed to update quotation"
            : "Failed to add quotation",
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  const total = rows.reduce(
    (sum, row) =>
      sum + (row.totalPrice ?? 0),
    0,
  );

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {isEdit
            ? `Edit Quotation${quotation?.quotationNumber ? ` — ${quotation.quotationNumber}` : ""}`
            : "New Quotation"}
        </DialogTitle>
      </DialogHeader>

      <div className="grid gap-4 py-2">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed p-3">
          <div className="text-sm text-muted-foreground">
            Upload the supplier's quotation
            PDF and the fields below will be
            pre-filled where possible — review
            and complete anything missing.
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => {
              const file =
                e.target.files?.[0];

              if (file) {
                handlePdfSelected(file);
              }

              e.target.value = "";
            }}
          />

          <Button
            type="button"
            variant="outline"
            className="h-10 shrink-0 rounded-lg"
            disabled={extracting}
            onClick={() =>
              fileInputRef.current?.click()
            }
          >
            <FileUp className="mr-2 h-4 w-4" />
            {extracting
              ? "Reading PDF..."
              : "Upload PDF"}
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label>Supplier</Label>

            <Select
              value={supplierId || undefined}
              onValueChange={setSupplierId}
            >
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Select supplier..." />
              </SelectTrigger>

              <SelectContent>
                {suppliers.map((s) => (
                  <SelectItem
                    key={s.id}
                    value={s.id}
                  >
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label>
              Quotation No. (optional)
            </Label>

            <Input
              value={quotationNumber}
              onChange={(e) =>
                setQuotationNumber(
                  e.target.value,
                )
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="grid gap-2">
            <Label>Quotation Date</Label>

            <Input
              type="date"
              value={quotationDate}
              onChange={(e) =>
                setQuotationDate(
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
        </div>

        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <Label>Priced Items</Label>

            <Badge variant="outline">
              Total:{" "}
              {formatCurrency(total)}
            </Badge>
          </div>

          <div className="overflow-x-auto rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[220px]">
                    Description
                  </TableHead>
                  <TableHead className="w-20">
                    Unit
                  </TableHead>
                  <TableHead className="w-24">
                    Qty
                  </TableHead>
                  <TableHead className="w-28">
                    Unit Price
                  </TableHead>
                  <TableHead className="w-28">
                    Total
                  </TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>

              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.key}>
                    <TableCell>
                      <Input
                        className="h-9"
                        value={
                          row.description
                        }
                        onChange={(e) =>
                          updateRow(row.key, {
                            description:
                              e.target
                                .value,
                          })
                        }
                        placeholder="Material description"
                      />
                    </TableCell>

                    <TableCell>
                      <Input
                        className="h-9"
                        value={row.unit ?? ""}
                        onChange={(e) =>
                          updateRow(row.key, {
                            unit:
                              e.target
                                .value ||
                              undefined,
                          })
                        }
                      />
                    </TableCell>

                    <TableCell>
                      <Input
                        className="h-9"
                        type="number"
                        value={
                          row.quantity ?? ""
                        }
                        onChange={(e) =>
                          updateRow(row.key, {
                            quantity: e.target
                              .value
                              ? Number(
                                  e.target
                                    .value,
                                )
                              : undefined,
                          })
                        }
                      />
                    </TableCell>

                    <TableCell>
                      <Input
                        className="h-9"
                        type="number"
                        value={
                          row.unitPrice ?? ""
                        }
                        onChange={(e) =>
                          updateRow(row.key, {
                            unitPrice: e.target
                              .value
                              ? Number(
                                  e.target
                                    .value,
                                )
                              : undefined,
                          })
                        }
                      />
                    </TableCell>

                    <TableCell>
                      <Input
                        className="h-9"
                        type="number"
                        value={
                          row.totalPrice ?? ""
                        }
                        onChange={(e) =>
                          updateRow(row.key, {
                            totalPrice: e
                              .target.value
                              ? Number(
                                  e.target
                                    .value,
                                )
                              : undefined,
                          })
                        }
                      />
                    </TableCell>

                    <TableCell>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() =>
                          removeRow(row.key)
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit rounded-lg"
            onClick={() =>
              setRows((prev) => [
                ...prev,
                newRow(),
              ])
            }
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Add Item
          </Button>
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
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : isEdit
                ? "Save Changes"
                : "Add Quotation"}
          </Button>
        </div>
      </div>
    </>
  );
}
