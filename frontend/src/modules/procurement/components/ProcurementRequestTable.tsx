"use client";

import { useState } from "react";

import Link from "next/link";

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

import { formatDate, formatCurrency } from "@/shared/utils";

import { ProcurementRequest } from "../types";

import StatusBadge from "./StatusBadge";

import RequestStatusActions from "./RequestStatusActions";

type Props = {
  projectId: string;
  requests: ProcurementRequest[];
};

export default function ProcurementRequestTable({
  projectId,
  requests,
}: Props) {
  const [search, setSearch] = useState("");

  const filtered = requests.filter(
    (request) =>
      !search ||
      request.title
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      request.requestNumber
        .toLowerCase()
        .includes(search.toLowerCase()),
  );

  return (
    <div className="content-spacing">
      <div className="dashboard-card p-4">
        <Input
          placeholder="Search by number or title..."
          className="h-11 rounded-xl"
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />
      </div>

      {!filtered.length ? (
        <EmptyState
          title="No Procurement Requests Yet"
          description="Raise a request for any material, equipment or service the site needs, then route it through RFQs to a purchase order."
        />
      ) : (
        <Card className="dashboard-card">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>No.</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>
                    Qty / Unit
                  </TableHead>
                  <TableHead>
                    Est. Value
                  </TableHead>
                  <TableHead>
                    Needed By
                  </TableHead>
                  <TableHead>
                    Requested By
                  </TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filtered.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/projects/${projectId}/procurement/requests/${request.id}`}
                        className="text-primary hover:underline"
                      >
                        {request.requestNumber}
                      </Link>
                    </TableCell>

                    <TableCell>
                      {request.title}
                    </TableCell>

                    <TableCell>
                      {request.quantity
                        ? `${request.quantity} ${request.unit ?? ""}`
                        : "—"}
                    </TableCell>

                    <TableCell>
                      {formatCurrency(
                        request.estimatedValue,
                      )}
                    </TableCell>

                    <TableCell>
                      {request.neededByDate
                        ? formatDate(
                            request.neededByDate,
                          )
                        : "—"}
                    </TableCell>

                    <TableCell>
                      {
                        request.requestedBy
                          .fullName
                      }
                    </TableCell>

                    <TableCell>
                      <StatusBadge
                        domain="request"
                        status={request.status}
                      />
                    </TableCell>

                    <TableCell className="text-right">
                      <RequestStatusActions
                        projectId={projectId}
                        requestId={request.id}
                        status={request.status}
                      />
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
