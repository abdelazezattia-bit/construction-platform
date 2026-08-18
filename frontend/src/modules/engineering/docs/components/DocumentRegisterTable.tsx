"use client";

import { useState } from "react";

import { Badge } from "@/shared/ui/badge";

import { Input } from "@/shared/ui/input";

import { Card, CardContent } from "@/shared/ui/card";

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

import { formatDate } from "@/shared/utils";

import {
  DocumentRegisterEntry,
  DocumentRegisterType,
} from "../types";

const TYPE_LABELS: Record<
  DocumentRegisterType,
  string
> = {
  SHOP_DRAWING: "Shop Drawing",
  RFI: "RFI",
  METHOD_STATEMENT: "Method Statement",
  DESIGN_CALCULATION:
    "Design Calculation",
  MATERIAL_SUBMITTAL:
    "Material Submittal",
};

const TYPE_COLORS: Record<string, string> = {
  SHOP_DRAWING:
    "bg-blue-100 text-blue-700 border-blue-200",
  RFI: "bg-amber-100 text-amber-700 border-amber-200",
  METHOD_STATEMENT:
    "bg-purple-100 text-purple-700 border-purple-200",
  DESIGN_CALCULATION:
    "bg-indigo-100 text-indigo-700 border-indigo-200",
  MATERIAL_SUBMITTAL:
    "bg-teal-100 text-teal-700 border-teal-200",
};

const statusColors: Record<string, string> =
  {
    DRAFT: "bg-zinc-100 text-zinc-700 border-zinc-200",
    OPEN: "bg-amber-100 text-amber-700 border-amber-200",
    SUBMITTED:
      "bg-blue-100 text-blue-700 border-blue-200",
    UNDER_REVIEW:
      "bg-amber-100 text-amber-700 border-amber-200",
    ANSWERED:
      "bg-blue-100 text-blue-700 border-blue-200",
    APPROVED:
      "bg-emerald-100 text-emerald-700 border-emerald-200",
    APPROVED_WITH_COMMENTS:
      "bg-emerald-100 text-emerald-700 border-emerald-200",
    REJECTED:
      "bg-red-100 text-red-700 border-red-200",
    REVISE_AND_RESUBMIT:
      "bg-amber-100 text-amber-700 border-amber-200",
    CLOSED:
      "bg-zinc-200 text-zinc-700 border-zinc-300",
  };

type Props = {
  entries: DocumentRegisterEntry[];
};

export default function DocumentRegisterTable({
  entries,
}: Props) {
  const [search, setSearch] = useState("");

  const [typeFilter, setTypeFilter] =
    useState<
      DocumentRegisterType | "all"
    >("all");

  const filtered = entries.filter(
    (entry) => {
      const matchesSearch =
        !search ||
        entry.title
          .toLowerCase()
          .includes(
            search.toLowerCase(),
          ) ||
        entry.number
          .toLowerCase()
          .includes(
            search.toLowerCase(),
          );

      const matchesType =
        typeFilter === "all" ||
        entry.type === typeFilter;

      return (
        matchesSearch && matchesType
      );
    },
  );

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
            onValueChange={(value) =>
              setTypeFilter(
                value as
                  | DocumentRegisterType
                  | "all",
              )
            }
          >
            <SelectTrigger className="h-11 w-full rounded-xl lg:w-[220px]">
              <SelectValue placeholder="Document Type" />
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
          title="No Documents Yet"
          description="Every shop drawing, RFI, method statement, design calculation and material submittal for this project will show up here."
        />
      ) : (
        <Card className="dashboard-card">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    No.
                  </TableHead>
                  <TableHead>
                    Title
                  </TableHead>
                  <TableHead>
                    Type
                  </TableHead>
                  <TableHead>
                    Submitted By
                  </TableHead>
                  <TableHead>
                    Date
                  </TableHead>
                  <TableHead>
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filtered.map(
                  (entry) => (
                    <TableRow
                      key={`${entry.type}-${entry.id}`}
                    >
                      <TableCell className="font-medium">
                        {entry.number}
                      </TableCell>

                      <TableCell>
                        {entry.title}
                      </TableCell>

                      <TableCell>
                        <Badge
                          className={
                            TYPE_COLORS[
                              entry
                                .type
                            ]
                          }
                        >
                          {
                            TYPE_LABELS[
                              entry
                                .type
                            ]
                          }
                        </Badge>
                      </TableCell>

                      <TableCell>
                        {
                          entry.submittedBy
                        }
                      </TableCell>

                      <TableCell>
                        {formatDate(
                          entry.createdAt,
                        )}
                      </TableCell>

                      <TableCell>
                        <Badge
                          className={
                            statusColors[
                              entry
                                .status
                            ]
                          }
                        >
                          {entry.status.replace(
                            /_/g,
                            " ",
                          )}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ),
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
