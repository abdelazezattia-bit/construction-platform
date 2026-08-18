"use client";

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

import LoadingState from "@/shared/ui-states/LoadingState";

import ErrorState from "@/shared/ui-states/ErrorState";

import { formatCurrency, formatDate } from "@/shared/utils";

import { useFinancialReport } from "../hooks/useProjectControls";

import {
  COST_CLASSIFICATION_COLORS,
  COST_CLASSIFICATION_LABELS,
  INDIRECT_CATEGORY_LABELS,
  HEAD_OFFICE_CATEGORY_LABELS,
} from "../constants";

// A small, deliberate palette — matches the badge colors already
// used for Direct / Indirect / Head Office elsewhere in this
// section, plus a distinct set for BOQ disciplines.
const CLASSIFICATION_CHART_COLORS: Record<
  string,
  string
> = {
  DIRECT: "#3b82f6",
  INDIRECT: "#f59e0b",
  HEAD_OFFICE: "#a855f7",
};

function tooltipCurrency(value: unknown) {
  return formatCurrency(Number(value));
}

type Props = {
  projectId: string;
};

export default function FinancialReportPage({
  projectId,
}: Props) {
  const {
    data: report,
    isLoading,
    isError,
  } = useFinancialReport(projectId);

  if (isLoading) {
    return <LoadingState />;
  }

  if (isError || !report) {
    return (
      <ErrorState description="Failed to load the financial report" />
    );
  }

  const variance =
    report.expenses.budgeted -
    report.expenses.actual;

  const financialProgress =
    report.boq.contractValue > 0
      ? (report.expenses.direct.actual /
          report.boq.contractValue) *
        100
      : 0;

  const physicalProgress =
    report.boq.progressPercent;

  const progressGap =
    financialProgress - physicalProgress;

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
        report.expenses[
          key === "DIRECT"
            ? "direct"
            : key === "INDIRECT"
              ? "indirect"
              : "headOffice"
        ].actual,
    }))
    .filter((d) => d.value > 0);

  const disciplineData =
    report.boqByCategory.map((bucket) => ({
      name: bucket.category,
      "Contract Value":
        bucket.contractValue,
      "Actual Spent":
        bucket.directActual,
    }));

  const locationData =
    report.boqByLocation
      .filter(
        (bucket) =>
          bucket.directActual > 0 ||
          bucket.contractValue > 0,
      )
      .map((bucket) => ({
        name: bucket.location || "—",
        "Contract Value":
          bucket.contractValue,
        "Actual Spent":
          bucket.directActual,
      }));

  const indirectChartData =
    report.byIndirectCategory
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
    report.byHeadOfficeCategory
      .slice()
      .sort((a, b) => b.actual - a.actual)
      .map((cat) => ({
        name:
          HEAD_OFFICE_CATEGORY_LABELS[
            cat.category as keyof typeof HEAD_OFFICE_CATEGORY_LABELS
          ] ?? cat.category,
        Actual: cat.actual,
      }));

  return (
    <div className="content-spacing">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Consolidated cost and
          productivity report — ready for
          the monthly project review.
        </p>

        <p className="text-xs text-muted-foreground">
          Generated{" "}
          {formatDate(report.generatedAt)}
        </p>
      </div>

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="dashboard-card p-4">
          <p className="text-sm text-muted-foreground">
            Contract Value
          </p>
          <p className="mt-2 text-2xl font-bold">
            {formatCurrency(
              report.boq.contractValue,
            )}
          </p>
        </div>

        <div className="dashboard-card p-4">
          <p className="text-sm text-muted-foreground">
            Total Actual Spend
          </p>
          <p className="mt-2 text-2xl font-bold">
            {formatCurrency(
              report.expenses.actual,
            )}
          </p>
        </div>

        <div className="dashboard-card p-4">
          <p className="text-sm text-muted-foreground">
            Physical Progress
          </p>
          <p className="mt-2 text-2xl font-bold text-primary">
            {physicalProgress.toFixed(1)}%
          </p>
        </div>

        <div className="dashboard-card p-4">
          <p className="text-sm text-muted-foreground">
            Financial Progress
          </p>
          <p className="mt-2 text-2xl font-bold text-primary">
            {financialProgress.toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {(
          [
            ["DIRECT", report.expenses.direct],
            [
              "INDIRECT",
              report.expenses.indirect,
            ],
            [
              "HEAD_OFFICE",
              report.expenses.headOffice,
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
                {formatCurrency(
                  bucket.budgeted,
                )}
              </span>
            </div>

            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-xs text-muted-foreground">
                Actual
              </span>
              <span className="font-semibold">
                {formatCurrency(
                  bucket.actual,
                )}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Cost split donut + discipline bar chart */}
      <div className="grid gap-4 lg:grid-cols-2">
        {classificationData.length > 0 && (
          <div className="dashboard-card p-4">
            <h2 className="mb-3 text-base font-semibold">
              Cost Split
            </h2>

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
                      tooltipCurrency
                    }
                  />

                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {disciplineData.length > 0 && (
          <div className="dashboard-card p-4">
            <h2 className="mb-3 text-base font-semibold">
              Direct Cost by Discipline
            </h2>

            <div className="h-64 w-full">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart
                  data={disciplineData}
                  layout="vertical"
                  margin={{
                    left: 16,
                  }}
                >
                  <XAxis
                    type="number"
                    tickFormatter={(v) =>
                      formatCurrency(v)
                    }
                    fontSize={11}
                  />

                  <YAxis
                    type="category"
                    dataKey="name"
                    width={90}
                    fontSize={12}
                  />

                  <Tooltip
                    formatter={
                      tooltipCurrency
                    }
                  />

                  <Legend />

                  <Bar
                    dataKey="Contract Value"
                    fill="#cbd5e1"
                    radius={[
                      0, 4, 4, 0,
                    ]}
                  />

                  <Bar
                    dataKey="Actual Spent"
                    fill="#3b82f6"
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

      {/* Location spend chart */}
      {locationData.length > 1 && (
        <div className="dashboard-card p-4">
          <h2 className="mb-3 text-base font-semibold">
            Direct Cost by Station
          </h2>

          <div className="h-72 w-full">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <BarChart data={locationData}>
                <XAxis
                  dataKey="name"
                  fontSize={11}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                  height={60}
                />

                <YAxis
                  tickFormatter={(v) =>
                    formatCurrency(v)
                  }
                  fontSize={11}
                  width={80}
                />

                <Tooltip
                  formatter={
                    tooltipCurrency
                  }
                />

                <Legend />

                <Bar
                  dataKey="Contract Value"
                  fill="#cbd5e1"
                  radius={[4, 4, 0, 0]}
                />

                <Bar
                  dataKey="Actual Spent"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Indirect / Head office category charts */}
      {(indirectChartData.length > 0 ||
        headOfficeChartData.length >
          0) && (
        <div className="grid gap-4 lg:grid-cols-2">
          {indirectChartData.length >
            0 && (
            <div className="dashboard-card p-4">
              <h2 className="mb-3 text-base font-semibold">
                Indirect Costs by Category
              </h2>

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
                    margin={{
                      left: 8,
                    }}
                  >
                    <XAxis
                      type="number"
                      tickFormatter={(
                        v,
                      ) =>
                        formatCurrency(v)
                      }
                      fontSize={11}
                    />

                    <YAxis
                      type="category"
                      dataKey="name"
                      width={150}
                      fontSize={11}
                    />

                    <Tooltip
                      formatter={
                        tooltipCurrency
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
              <h2 className="mb-3 text-base font-semibold">
                Head Office Costs by
                Category
              </h2>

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
                    margin={{
                      left: 8,
                    }}
                  >
                    <XAxis
                      type="number"
                      tickFormatter={(
                        v,
                      ) =>
                        formatCurrency(v)
                      }
                      fontSize={11}
                    />

                    <YAxis
                      type="category"
                      dataKey="name"
                      width={150}
                      fontSize={11}
                    />

                    <Tooltip
                      formatter={
                        tooltipCurrency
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

      {/* Financial vs Physical progress */}
      <div className="dashboard-card p-4">
        <h2 className="mb-3 text-lg font-semibold">
          Financial vs. Physical Progress
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-sm text-muted-foreground">
              Financial Progress (Direct
              costs spent)
            </p>
            <p className="mt-1 text-xl font-bold">
              {financialProgress.toFixed(1)}
              %
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Physical Progress (BOQ
              executed)
            </p>
            <p className="mt-1 text-xl font-bold">
              {physicalProgress.toFixed(1)}
              %
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Gap
            </p>
            <p
              className={`mt-1 text-xl font-bold ${
                Math.abs(progressGap) > 10
                  ? "text-red-600"
                  : "text-emerald-600"
              }`}
            >
              {progressGap > 0 ? "+" : ""}
              {progressGap.toFixed(1)} pts
            </p>
          </div>
        </div>

        <p className="mt-3 text-xs text-muted-foreground">
          A large positive gap means direct
          costs are running ahead of physical
          progress — worth flagging in the
          review. A large negative gap means
          work is outpacing what&apos;s been
          charged so far.
        </p>
      </div>

      {/* Overall budget variance */}
      <div className="dashboard-card p-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-sm text-muted-foreground">
              Total Budgeted (all
              classifications)
            </p>
            <p className="mt-1 text-xl font-bold">
              {formatCurrency(
                report.expenses.budgeted,
              )}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Total Actual
            </p>
            <p className="mt-1 text-xl font-bold">
              {formatCurrency(
                report.expenses.actual,
              )}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Variance
            </p>
            <p
              className={`mt-1 text-xl font-bold ${
                variance < 0
                  ? "text-red-600"
                  : "text-emerald-600"
              }`}
            >
              {formatCurrency(variance)}
            </p>
          </div>
        </div>
      </div>

      {/* Top spending items */}
      <div>
        <h2 className="mb-1 text-lg font-semibold">
          Top Spending Items
        </h2>

        <p className="mb-3 text-xs text-muted-foreground">
          Only BOQ items with a Direct
          expense charged against them,
          ranked by actual spend — not the
          full Bill of Quantities.
        </p>

        {!report.topSpendingItems.length ? (
          <p className="text-sm text-muted-foreground">
            No direct expenses have been
            charged to a BOQ item yet.
          </p>
        ) : (
          <Card className="dashboard-card">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      Item No.
                    </TableHead>
                    <TableHead>
                      Location
                    </TableHead>
                    <TableHead>
                      Description
                    </TableHead>
                    <TableHead>
                      Contract Value
                    </TableHead>
                    <TableHead>
                      Actual Spent
                    </TableHead>
                    <TableHead>
                      Remaining
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {report.topSpendingItems.map(
                    (item) => (
                      <TableRow
                        key={item.id}
                      >
                        <TableCell className="font-medium">
                          {item.itemNumber}
                        </TableCell>

                        <TableCell>
                          {item.location ||
                            "—"}
                        </TableCell>

                        <TableCell className="max-w-xs truncate">
                          {
                            item.description
                          }
                        </TableCell>

                        <TableCell>
                          {formatCurrency(
                            item.contractValue,
                          )}
                        </TableCell>

                        <TableCell>
                          {formatCurrency(
                            item.directActual,
                          )}
                        </TableCell>

                        <TableCell
                          className={
                            item.variance <
                            0
                              ? "text-red-600"
                              : ""
                          }
                        >
                          {formatCurrency(
                            item.variance,
                          )}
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
    </div>
  );
}
