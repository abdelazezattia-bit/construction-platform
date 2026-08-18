"use client";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";

import LoadingState from "@/shared/ui-states/LoadingState";

import { useSuppliers } from "../hooks";

import SupplierTable from "../components/SupplierTable";

import SupplierFormDialog from "../components/SupplierFormDialog";

export default function SuppliersPage() {
  const {
    data: suppliers = [],
    isLoading,
  } = useSuppliers(true);

  return (
    <div className="content-spacing">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Company-wide supplier directory,
          shared across every project.
        </p>

        <SupplierFormDialog>
          <Button className="h-11 rounded-xl px-5">
            <Plus className="mr-2 h-4 w-4" />
            New Supplier
          </Button>
        </SupplierFormDialog>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : (
        <SupplierTable suppliers={suppliers} />
      )}
    </div>
  );
}
