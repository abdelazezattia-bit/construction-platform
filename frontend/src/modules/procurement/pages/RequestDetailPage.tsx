"use client";

import { useState } from "react";

import Link from "next/link";

import { toast } from "sonner";

import {
  ArrowLeft,
  Download,
  Plus,
  Upload,
} from "lucide-react";

import { Button } from "@/shared/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";

import LoadingState from "@/shared/ui-states/LoadingState";

import ErrorState from "@/shared/ui-states/ErrorState";

import EmptyState from "@/shared/ui-states/EmptyState";

import {
  formatDate,
  formatCurrency,
  getErrorMessage,
} from "@/shared/utils";

import { useProcurementRequestDetail } from "../hooks";

import { procurementService } from "../service";

import StatusBadge from "../components/StatusBadge";

import RequestStatusActions from "../components/RequestStatusActions";

import CreateRfqDialog from "../components/CreateRfqDialog";

import ImportRequestItemsDialog from "../components/ImportRequestItemsDialog";

import QuotationsTable from "../components/QuotationsTable";

import PurchaseOrderTable from "../components/PurchaseOrderTable";

type Props = {
  projectId: string;
  requestId: string;
};

export default function RequestDetailPage({
  projectId,
  requestId,
}: Props) {
  const {
    data: request,
    isLoading,
    isError,
  } = useProcurementRequestDetail(
    projectId,
    requestId,
  );

  const [downloading, setDownloading] =
    useState(false);

  async function handleDownloadPdf(
    requestNumber: string,
  ) {
    try {
      setDownloading(true);

      const blob =
        await procurementService.downloadRequestPdf(
          projectId,
          requestId,
        );

      const url =
        window.URL.createObjectURL(blob);

      const link =
        document.createElement('a');

      link.href = url;
      link.download = `${requestNumber}.pdf`;
      link.click();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to generate the request PDF",
        ),
      );
    } finally {
      setDownloading(false);
    }
  }

  if (isLoading) {
    return <LoadingState />;
  }

  if (isError || !request) {
    return (
      <ErrorState description="Failed to load this procurement request" />
    );
  }

  const hasOpenRfq = request.rfqs.some(
    (rfq) =>
      rfq.status !== "CLOSED" &&
      !rfq.quotations.some(
        (q) => q.status === "SELECTED",
      ),
  );

  return (
    <div className="content-spacing">
      <div>
        <Link
          href={`/projects/${projectId}/procurement`}
          className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Procurement
        </Link>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1>{request.requestNumber}</h1>

              <StatusBadge
                domain="request"
                status={request.status}
              />
            </div>

            <p className="text-muted-foreground">
              {request.title}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <ImportRequestItemsDialog
              projectId={projectId}
              requestId={request.id}
            >
              <Button
                size="sm"
                variant="outline"
                className="h-9 rounded-lg"
              >
                <Upload className="mr-1.5 h-3.5 w-3.5" />
                Import Items
              </Button>
            </ImportRequestItemsDialog>

            <Button
              size="sm"
              variant="outline"
              className="h-9 rounded-lg"
              disabled={downloading}
              onClick={() =>
                handleDownloadPdf(
                  request.requestNumber,
                )
              }
            >
              <Download className="mr-1.5 h-3.5 w-3.5" />
              {downloading
                ? "Generating..."
                : "Download PDF"}
            </Button>

            <RequestStatusActions
              projectId={projectId}
              requestId={request.id}
              status={request.status}
            />
          </div>
        </div>
      </div>

      <Card className="dashboard-card">
        <CardContent className="grid grid-cols-2 gap-4 p-6 sm:grid-cols-3 lg:grid-cols-6">
          <Field
            label="Category"
            value={request.category ?? "—"}
          />
          <Field
            label="Quantity"
            value={
              request.quantity
                ? `${request.quantity} ${request.unit ?? ""}`
                : "—"
            }
          />
          <Field
            label="Est. Value"
            value={formatCurrency(
              request.estimatedValue,
            )}
          />
          <Field
            label="Needed By"
            value={
              request.neededByDate
                ? formatDate(
                    request.neededByDate,
                  )
                : "—"
            }
          />
          <Field
            label="Requested By"
            value={
              request.requestedBy.fullName
            }
          />
          <Field
            label="Raised On"
            value={formatDate(
              request.createdAt,
            )}
          />
        </CardContent>

        {request.description && (
          <CardContent className="border-t p-6 pt-4 text-sm text-muted-foreground">
            {request.description}
          </CardContent>
        )}
      </Card>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          Requests for Quotation
        </h2>

        <CreateRfqDialog
          projectId={projectId}
          requestId={request.id}
        >
          <Button
            variant="outline"
            className="h-10 rounded-xl"
            disabled={
              request.status === "CLOSED" ||
              request.status === "REJECTED"
            }
          >
            <Plus className="mr-2 h-4 w-4" />
            {hasOpenRfq
              ? "Send Another RFQ"
              : "Send RFQ"}
          </Button>
        </CreateRfqDialog>
      </div>

      {!request.rfqs.length ? (
        <EmptyState
          title="No RFQs Sent Yet"
          description="Send this request to one or more suppliers to start collecting quotations."
        />
      ) : (
        <div className="content-spacing">
          {request.rfqs.map((rfq) => (
            <Card
              key={rfq.id}
              className="dashboard-card"
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="flex items-center gap-3 text-base">
                  {rfq.rfqNumber}

                  <StatusBadge
                    domain="rfq"
                    status={rfq.status}
                  />
                </CardTitle>

                <span className="text-xs text-muted-foreground">
                  {rfq.dueDate
                    ? `Due ${formatDate(rfq.dueDate)}`
                    : "No due date"}
                </span>
              </CardHeader>

              <CardContent className="p-0">
                <QuotationsTable
                  projectId={projectId}
                  requestId={request.id}
                  quotations={rfq.quotations}
                  rfqClosed={
                    rfq.status === "CLOSED"
                  }
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <h2 className="text-lg font-semibold">
        Purchase Orders
      </h2>

      {!request.purchaseOrders.length ? (
        <EmptyState
          title="No Purchase Order Yet"
          description="Award a quotation above to automatically generate a purchase order."
        />
      ) : (
        <PurchaseOrderTable
          projectId={projectId}
          purchaseOrders={
            request.purchaseOrders
          }
          hideSearch
        />
      )}
    </div>
  );
}

function Field({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-medium">
        {value}
      </p>
    </div>
  );
}
