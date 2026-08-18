"use client";

import { useState } from "react";

import Link from "next/link";

import { Badge } from "@/shared/ui/badge";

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

import EmptyState from "@/shared/ui-states/EmptyState";

import { formatDate, formatCurrency } from "@/shared/utils";

import { ProcurementRegisterEntry } from "../types";

import { STATUS_COLOR_MAPS } from "./StatusBadge";

const TYPE_LABELS: Record<string, string> = {
  PROCUREMENT_REQUEST: "Procurement Request",
  PURCHASE_ORDER: "Purchase Order",
};

const TYPE_COLORS: Record<string, string> = {
  PROCUREMENT_REQUEST:
    "bg-amber-100 text-amber-700 border-amber-200",
  PURCHASE_ORDER:
    "bg-indigo-100 text-indigo-700 border-indigo-200",
};

type Props = {
  projectId: string;
  entries: ProcurementRegisterEntry[];
};

export default function ProcurementRegisterTable({
  projectId,
  entries,
}: Props) {
  const [search, setSearch] = useState("");

  const [typeFilter, setTypeFilter] = useState<
    string
  >("all");

  const filtered = entries.filter((entry) => {
    const matchesSearch =
      !search ||
      entry.title
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      entry.number
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesType =
      typeFilter === "all" ||
      entry.type === typeFilter;

    return matchesSearch && matchesType;
  });

  return (
    <div className="content-spacing">
      <div className="dashboard-card p-4">
        <div className="flex flex-col gap-4 lg:flex-row">
          <Input
            placeholder="Search by number or title..."
            className="h-11 flex-1 rounded-xl"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          <Select
            value={typeFilter}
            onValueChange={setTypeFilter}
          >
            <SelectTrigger className="h-11 w-full rounded-xl lg:w-[220px]">
              <SelectValue placeholder="Type" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">
                All Types
              </SelectItem>

              {Object.entries(
                TYPE_LABELS,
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
      </div>

      {!filtered.length ? (
        <EmptyState
          title="Nothing Procured Yet"
          description="Every procurement request and purchase order for this project will show up here as one consolidated register."
        />
      ) : (
        <Card className="dashboard-card">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>No.</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>By</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filtered.map((entry) => (
                  <TableRow
                    key={`${entry.type}-${entry.id}`}
                  >
                    <TableCell className="font-medium">
                      {entry.type ===
                      "PROCUREMENT_REQUEST" ? (
                        <Link
                          href={`/projects/${projectId}/procurement/requests/${entry.id}`}
                          className="text-primary hover:underline"
                        >
                          {entry.number}
                        </Link>
                      ) : (
                        entry.number
                      )}
                    </TableCell>

                    <TableCell>
                      {entry.title}
                    </TableCell>

                    <TableCell>
                      <Badge
                        className={
                          TYPE_COLORS[
                            entry.type
                          ]
                        }
                      >
                        {
                          TYPE_LABELS[
                            entry.type
                          ]
                        }
                      </Badge>
                    </TableCell>

                    <TableCell>
                      {entry.party}
                    </TableCell>

                    <TableCell>
                      {formatCurrency(
                        entry.amount,
                      )}
                    </TableCell>

                    <TableCell>
                      {formatDate(
                        entry.createdAt,
                      )}
                    </TableCell>

                    <TableCell>
                      <Badge
                        className={
                          STATUS_COLOR_MAPS[
                            entry.type ===
                            "PROCUREMENT_REQUEST"
                              ? "request"
                              : "purchaseOrder"
                          ][entry.status] ??
                          "bg-zinc-100 text-zinc-700 border-zinc-200"
                        }
                      >
                        {entry.status.replace(
                          /_/g,
                          " ",
                        )}
                      </Badge>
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
