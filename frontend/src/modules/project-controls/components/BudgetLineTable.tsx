"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Check, Trash2 } from "lucide-react";

import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Badge } from "@/shared/ui/badge";

import { Button } from "@/shared/ui/button";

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

import LoadingState from "@/shared/ui-states/LoadingState";

import EmptyState from "@/shared/ui-states/EmptyState";

import { projectControlsService } from "../services/project-controls.service";

import { useBudgetLines } from "../hooks/useProjectControls";

import { BudgetLine } from "../types/project-controls.types";

import {
  COST_CLASSIFICATION_COLORS,
  COST_CLASSIFICATION_LABELS,
  HEAD_OFFICE_CATEGORY_LABELS,
  INDIRECT_CATEGORY_LABELS,
} from "../constants";

function money(value: number) {
  return `$${value.toLocaleString(
    undefined,
    { maximumFractionDigits: 0 },
  )}`;
}

function tooltipMoney(value: unknown) {
  return money(Number(value));
}

const CLASSIFICATION_CHART_COLORS: Record<
  string,
  string
> = {
  DIRECT: "#3b82f6",
  INDIRECT: "#f59e0b",
  HEAD_OFFICE: "#a855f7",
};

function categoryLabel(line: BudgetLine) {
  if (
    line.costClassification === "DIRECT"
  ) {
    if (!line.boqItem) {
      return "—";
    }

    return line.boqItem.location
      ? `BOQ ${line.boqItem.itemNumber} (${line.boqItem.location})`
      : `BOQ ${line.boqItem.itemNumber}`;
  }

  if (
    line.costClassification === "INDIRECT" &&
    line.indirectCategory
  ) {
    return INDIRECT_CATEGORY_LABELS[
      line.indirectCategory
    ];
  }

  if (
    line.costClassification ===
      "HEAD_OFFICE" &&
    line.headOfficeCategory
  ) {
    return HEAD_OFFICE_CATEGORY_LABELS[
      line.headOfficeCategory
    ];
  }

  return "—";
}

function ActualAmountCell({
  projectId,
  lineId,
  value,
}: {
  projectId: string;
  lineId: string;
  value: number;
}) {
  const [editing, setEditing] =
    useState(false);

  const [amount, setAmount] = useState(
    String(value),
  );

  const queryClient = useQueryClient();

  async function handleSave() {
    try {
      await projectControlsService.updateBudgetLine(
        projectId,
        lineId,
        { actualAmount: Number(amount) },
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "budget-lines",
          projectId,
        ],
      });

      setEditing(false);

      toast.success(
        "Actual amount updated",
      );
    } catch {
      toast.error(
        "Failed to update amount",
      );
    }
  }

  if (!editing) {
    return (
      <button
        className="rounded-md px-2 py-1 text-left hover:bg-muted"
        onClick={() => setEditing(true)}
      >
        {money(value)}
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Input
        type="number"
        value={amount}
        onChange={(e) =>
          setAmount(e.target.value)
        }
        className="h-8 w-28 rounded-lg"
        autoFocus
      />

      <Button
        size="icon"
        className="h-8 w-8"
        onClick={handleSave}
      >
        <Check className="h-4 w-4" />
      </Button>
    </div>
  );
}

type Props = {
  projectId: string;
};

export default function BudgetLineTable({
  projectId,
}: Props) {
  const queryClient = useQueryClient();

  const { data, isLoading } =
    useBudgetLines(projectId);

  async function handleDelete(
    id: string,
  ) {
    try {
      await projectControlsService.removeBudgetLine(
        projectId,
        id,
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "budget-lines",
          projectId,
        ],
      });

      toast.success(
        "Budget line deleted",
      );
    } catch {
      toast.error(
        "Failed to delete budget line",
      );
    }
  }

  if (isLoading) {
    return <LoadingState />;
  }

  const lines = data?.lines ?? [];

  const totals = data?.totals ?? {
    budgeted: 0,
    actual: 0,
    direct: { budgeted: 0, actual: 0 },
    indirect: { budgeted: 0, actual: 0 },
    headOffice: { budgeted: 0, actual: 0 },
  };

  const byIndirectCategory =
    data?.byIndirectCategory ?? [];

  const byHeadOfficeCategory =
    data?.byHeadOfficeCategory ?? [];

  const variance =
    totals.budgeted - totals.actual;

  const classificationData = (
    [
      "DIRECT",
      "INDIRECT",
      "HEAD_OFFICE",
    ] as const
  )
    .map((key) => ({
      key,
      name: COST_CLASSIFICATION_LABELS[
        key
      ],
      value:
        totals[
          key === "DIRECT"
            ? "direct"
            : key === "INDIRECT"
              ? "indirect"
              : "headOffice"
        ].actual,
    }))
    .filter((d) => d.value > 0);

  const indirectChartData =
    byIndirectCategory
      .slice()
      .sort((a, b) => b.actual - a.actual)
      .slice(0, 8)
      .map((cat) => ({
        name:
          INDIRECT_CATEGORY_LABELS[
            cat.category as keyof typeof INDIRECT_CATEGORY_LABELS
          ] ?? cat.category,
        Actual: cat.actual,
      }));

  const headOfficeChartData =
    byHeadOfficeCategory
      .slice()
      .sort((a, b) => b.actual - a.actual)
      .map((cat) => ({
        name:
          HEAD_OFFICE_CATEGORY_LABELS[
            cat.category as keyof typeof HEAD_OFFICE_CATEGORY_LABELS
          ] ?? cat.category,
        Actual: cat.actual,
      }));

  if (!lines.length) {
    return (
      <EmptyState
        title="No Budget Lines Yet"
        description="Break the project cost down into Direct (per BOQ item), Indirect (site overheads) and Head Office (G&A) budget lines."
      />
    );
  }

  return (
    <div className="content-spacing">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="dashboard-card p-4">
          <p className="text-sm text-muted-foreground">
            Total Budgeted
          </p>

          <p className="mt-2 text-2xl font-bold">
            {money(totals.budgeted)}
          </p>
        </div>

        <div className="dashboard-card p-4">
          <p className="text-sm text-muted-foreground">
            Total Actual
          </p>

          <p className="mt-2 text-2xl font-bold">
            {money(totals.actual)}
          </p>
        </div>

        <div className="dashboard-card p-4">
          <p className="text-sm text-muted-foreground">
            Variance
          </p>

          <p
            className={`mt-2 text-2xl font-bold ${
              variance < 0
                ? "text-red-600"
                : "text-emerald-600"
            }`}
          >
            {money(variance)}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {(
          [
            ["DIRECT", totals.direct],
            ["INDIRECT", totals.indirect],
            [
              "HEAD_OFFICE",
              totals.headOffice,
            ],
          ] as const
        ).map(([classification, bucket]) => (
          <div
            key={classification}
            className="dashboard-card p-4"
          >
            <Badge
              className={
                COST_CLASSIFICATION_COLORS[
                  classification
                ]
              }
            >
              {
                COST_CLASSIFICATION_LABELS[
                  classification
                ]
              }
            </Badge>

            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-xs text-muted-foreground">
                Budgeted
              </span>
              <span className="font-semibold">
                {money(bucket.budgeted)}
              </span>
            </div>

            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-xs text-muted-foreground">
                Actual
              </span>
              <span className="font-semibold">
                {money(bucket.actual)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {classificationData.length > 0 && (
        <div className="dashboard-card p-4">
          <h3 className="mb-3 text-sm font-semibold text-muted-foreground">
            Cost Split
          </h3>

          <div className="h-64 w-full">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <PieChart>
                <Pie
                  data={classificationData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="55%"
                  outerRadius="85%"
                  paddingAngle={2}
                >
                  {classificationData.map(
                    (entry) => (
                      <Cell
                        key={entry.key}
                        fill={
                          CLASSIFICATION_CHART_COLORS[
                            entry.key
                          ]
                        }
                      />
                    ),
                  )}
                </Pie>

                <Tooltip
                  formatter={
                    tooltipMoney
                  }
                />

                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {(indirectChartData.length > 0 ||
        headOfficeChartData.length >
          0) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {indirectChartData.length >
            0 && (
            <div className="dashboard-card p-4">
              <h3 className="mb-3 text-sm font-semibold text-muted-foreground">
                Indirect Costs by Category
              </h3>

              <div
                className="w-full"
                style={{
                  height:
                    indirectChartData.length *
                      32 +
                    24,
                }}
              >
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <BarChart
                    data={
                      indirectChartData
                    }
                    layout="vertical"
                    margin={{ left: 8 }}
                  >
                    <XAxis
                      type="number"
                      tickFormatter={(
                        v,
                      ) => money(v)}
                      fontSize={11}
                    />

                    <YAxis
                      type="category"
                      dataKey="name"
                      width={140}
                      fontSize={11}
                    />

                    <Tooltip
                      formatter={
                        tooltipMoney
                      }
                    />

                    <Bar
                      dataKey="Actual"
                      fill="#f59e0b"
                      radius={[
                        0, 4, 4, 0,
                      ]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {headOfficeChartData.length >
            0 && (
            <div className="dashboard-card p-4">
              <h3 className="mb-3 text-sm font-semibold text-muted-foreground">
                Head Office Costs by
                Category
              </h3>

              <div
                className="w-full"
                style={{
                  height:
                    headOfficeChartData.length *
                      32 +
                    24,
                }}
              >
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <BarChart
                    data={
                      headOfficeChartData
                    }
                    layout="vertical"
                    margin={{ left: 8 }}
                  >
                    <XAxis
                      type="number"
                      tickFormatter={(
                        v,
                      ) => money(v)}
                      fontSize={11}
                    />

                    <YAxis
                      type="category"
                      dataKey="name"
                      width={140}
                      fontSize={11}
                    />

                    <Tooltip
                      formatter={
                        tooltipMoney
                      }
                    />

                    <Bar
                      dataKey="Actual"
                      fill="#a855f7"
                      radius={[
                        0, 4, 4, 0,
                      ]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      <Card className="dashboard-card">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  Classification
                </TableHead>
                <TableHead>
                  Reference
                </TableHead>
                <TableHead>
                  Description
                </TableHead>
                <TableHead>
                  Budgeted
                </TableHead>
                <TableHead>
                  Actual
                </TableHead>
                <TableHead className="w-[50px]" />
              </TableRow>
            </TableHeader>

            <TableBody>
              {lines.map((line) => (
                <TableRow key={line.id}>
                  <TableCell>
                    <Badge
                      className={
                        COST_CLASSIFICATION_COLORS[
                          line
                            .costClassification
                        ]
                      }
                    >
                      {
                        COST_CLASSIFICATION_LABELS[
                          line
                            .costClassification
                        ]
                      }
                    </Badge>
                  </TableCell>

                  <TableCell className="text-sm text-muted-foreground">
                    {categoryLabel(line)}
                  </TableCell>

                  <TableCell className="font-medium">
                    {line.description}
                  </TableCell>

                  <TableCell>
                    {money(
                      line.budgetedAmount,
                    )}
                  </TableCell>

                  <TableCell>
                    <ActualAmountCell
                      projectId={
                        projectId
                      }
                      lineId={line.id}
                      value={
                        line.actualAmount
                      }
                    />
                  </TableCell>

                  <TableCell>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() =>
                        handleDelete(
                          line.id,
                        )
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
