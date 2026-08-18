"use client";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";

import LoadingState from "@/shared/ui-states/LoadingState";

import { usePurchaseOrders } from "../hooks";

import PurchaseOrderTable from "../components/PurchaseOrderTable";

import CreatePurchaseOrderDialog from "../components/CreatePurchaseOrderDialog";

type Props = {
  projectId: string;
};

export default function PurchaseOrdersPage({
  projectId,
}: Props) {
  const {
    data: purchaseOrders = [],
    isLoading,
  } = usePurchaseOrders(projectId);

  return (
    <div className="content-spacing">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Every order issued to a supplier on
          this project, and its Cost Control
          linkage.
        </p>

        <CreatePurchaseOrderDialog
          projectId={projectId}
        >
          <Button className="h-11 rounded-xl px-5">
            <Plus className="mr-2 h-4 w-4" />
            New Purchase Order
          </Button>
        </CreatePurchaseOrderDialog>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : (
        <PurchaseOrderTable
          projectId={projectId}
          purchaseOrders={purchaseOrders}
        />
      )}
    </div>
  );
}
