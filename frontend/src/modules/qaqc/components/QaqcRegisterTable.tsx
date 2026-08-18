"use client";

import { useState } from "react";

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

import { formatDate } from "@/shared/utils";

import {
  QaqcRegisterEntry,
  QaqcRegisterType,
} from "../types/qaqc.types";

const TYPE_LABELS: Record<
  QaqcRegisterType,
  string
> = {
  MIR: "Material Inspection",
  WIR: "Work Inspection",
  NCR: "Non-Conformance",
  PUNCH_ITEM: "Punch List Item",
  CHECKLIST: "Quality Checklist",
  ITP: "Inspection Test Plan",
};

const TYPE_COLORS: Record<string, string> = {
  MIR: "bg-blue-100 text-blue-700 border-blue-200",
  WIR: "bg-indigo-100 text-indigo-700 border-indigo-200",
  NCR: "bg-red-100 text-red-700 border-red-200",
  PUNCH_ITEM:
    "bg-amber-100 text-amber-700 border-amber-200",
  CHECKLIST:
    "bg-purple-100 text-purple-700 border-purple-200",
  ITP: "bg-teal-100 text-teal-700 border-teal-200",
};

const statusColors: Record<string, string> =
  {
    PENDING_INSPECTION:
      "bg-amber-100 text-amber-700 border-amber-200",
    REQUESTED:
      "bg-blue-100 text-blue-700 border-blue-200",
    INSPECTED:
      "bg-blue-100 text-blue-700 border-blue-200",
    APPROVED:
      "bg-emerald-100 text-emerald-700 border-emerald-200",
    REJECTED:
      "bg-red-100 text-red-700 border-red-200",
    OPEN: "bg-red-100 text-red-700 border-red-200",
    CORRECTIVE_ACTION_PROPOSED:
      "bg-amber-100 text-amber-700 border-amber-200",
    IN_PROGRESS:
      "bg-amber-100 text-amber-700 border-amber-200",
    RESOLVED:
      "bg-blue-100 text-blue-700 border-blue-200",
    DRAFT:
      "bg-zinc-100 text-zinc-700 border-zinc-200",
    ACTIVE:
      "bg-blue-100 text-blue-700 border-blue-200",
    COMPLETED:
      "bg-emerald-100 text-emerald-700 border-emerald-200",
    CLOSED:
      "bg-zinc-200 text-zinc-700 border-zinc-300",
  };

type Props = {
  entries: QaqcRegisterEntry[];
};

export default function QaqcRegisterTable({
  entries,
}: Props) {
  const [search, setSearch] = useState("");

  const [typeFilter, setTypeFilter] =
    useState<string>("all");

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
          title="Nothing Logged Yet"
          description="Every inspection, NCR, punch item, checklist and test plan for this project will show up here as one consolidated register."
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
                      {entry.number}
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
                      {entry.by}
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
                            entry.status
                          ] ??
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
