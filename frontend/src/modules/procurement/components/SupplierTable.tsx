"use client";

import { useState } from "react";

import { Paperclip, Pencil } from "lucide-react";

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

import EmptyState from "@/shared/ui-states/EmptyState";

import { Supplier } from "../types";

import SupplierFormDialog from "./SupplierFormDialog";

import SupplierDocumentsDialog from "./SupplierDocumentsDialog";

const SUPPLIER_TYPE_LABELS: Record<
  string,
  string
> = {
  CONTRACTOR: "Contractor",
  SUPPLIER: "Supplier",
};

type Props = {
  suppliers: Supplier[];
};

export default function SupplierTable({
  suppliers,
}: Props) {
  const [search, setSearch] = useState("");

  const filtered = suppliers.filter(
    (supplier) =>
      !search ||
      supplier.name
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      supplier.contactPerson
        ?.toLowerCase()
        .includes(search.toLowerCase()),
  );

  return (
    <div className="content-spacing">
      <div className="dashboard-card p-4">
        <Input
          placeholder="Search suppliers by name or contact..."
          className="h-11 rounded-xl"
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />
      </div>

      {!filtered.length ? (
        <EmptyState
          title="No Suppliers Yet"
          description="Add the vendors and subcontractors you buy materials and services from. They will be available across every project when sending RFQs."
        />
      ) : (
        <Card className="dashboard-card">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    Company
                  </TableHead>
                  <TableHead>
                    Contact
                  </TableHead>
                  <TableHead>
                    Email
                  </TableHead>
                  <TableHead>
                    Phone
                  </TableHead>
                  <TableHead>
                    Category
                  </TableHead>
                  <TableHead>
                    Type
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
                {filtered.map((supplier) => (
                  <TableRow key={supplier.id}>
                    <TableCell className="font-medium">
                      {supplier.name}
                    </TableCell>

                    <TableCell>
                      {supplier.contactPerson ||
                        "—"}
                    </TableCell>

                    <TableCell>
                      {supplier.email || "—"}
                    </TableCell>

                    <TableCell>
                      {supplier.phone || "—"}
                    </TableCell>

                    <TableCell>
                      {supplier.category ? (
                        <Badge variant="outline">
                          {supplier.category}
                        </Badge>
                      ) : (
                        "—"
                      )}
                    </TableCell>

                    <TableCell>
                      {supplier.supplierType ? (
                        <div>
                          <Badge variant="outline">
                            {
                              SUPPLIER_TYPE_LABELS[
                                supplier
                                  .supplierType
                              ]
                            }
                          </Badge>

                          {supplier.specialization && (
                            <p className="mt-1 text-xs text-muted-foreground">
                              {
                                supplier.specialization
                              }
                            </p>
                          )}
                        </div>
                      ) : (
                        "—"
                      )}
                    </TableCell>

                    <TableCell>
                      <Badge
                        className={
                          supplier.isActive
                            ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                            : "bg-zinc-200 text-zinc-700 border-zinc-300"
                        }
                      >
                        {supplier.isActive
                          ? "Active"
                          : "Inactive"}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <SupplierDocumentsDialog
                          supplier={supplier}
                        >
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                          >
                            <Paperclip className="h-4 w-4" />
                          </Button>
                        </SupplierDocumentsDialog>

                        <SupplierFormDialog
                          supplier={
                            supplier
                          }
                        >
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </SupplierFormDialog>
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
