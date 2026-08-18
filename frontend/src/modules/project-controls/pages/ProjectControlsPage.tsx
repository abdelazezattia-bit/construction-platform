"use client";

import { Plus, Upload } from "lucide-react";

import { Button } from "@/shared/ui/button";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/ui/tabs";

import CreateMilestoneDialog from "../components/CreateMilestoneDialog";

import MilestoneTable from "../components/MilestoneTable";

import CreateBudgetLineDialog from "../components/CreateBudgetLineDialog";

import ImportBudgetLinesDialog from "../components/ImportBudgetLinesDialog";

import BudgetLineTable from "../components/BudgetLineTable";

import BoqPage from "./BoqPage";

import FinancialReportPage from "./FinancialReportPage";

type Props = {
  projectId: string;
};

export default function ProjectControlsPage({
  projectId,
}: Props) {
  return (
    <div className="content-spacing">
      <div>
        <h1>Project Controls</h1>

        <p className="text-muted-foreground">
          Planning schedules, bill of
          quantities, expenses and
          financial reporting
        </p>
      </div>

      <Tabs defaultValue="planning">
        <div className="overflow-x-auto">
          <TabsList>
            <TabsTrigger value="planning">
              Planning
            </TabsTrigger>

            <TabsTrigger value="boq">
              Bill of Quantities
            </TabsTrigger>

            <TabsTrigger value="expenses">
              Expenses
            </TabsTrigger>

            <TabsTrigger value="financial-report">
              Financial Report
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent
          value="planning"
          className="content-spacing"
        >
          <div className="flex justify-end">
            <CreateMilestoneDialog
              projectId={projectId}
            >
              <Button className="h-10 rounded-xl px-4">
                <Plus className="mr-2 h-4 w-4" />
                New Milestone
              </Button>
            </CreateMilestoneDialog>
          </div>

          <MilestoneTable
            projectId={projectId}
          />
        </TabsContent>

        <TabsContent
          value="boq"
          className="content-spacing"
        >
          <BoqPage projectId={projectId} />
        </TabsContent>

        <TabsContent
          value="expenses"
          className="content-spacing"
        >
          <div className="flex justify-end gap-3">
            <ImportBudgetLinesDialog
              projectId={projectId}
            >
              <Button
                variant="outline"
                className="h-10 rounded-xl px-4"
              >
                <Upload className="mr-2 h-4 w-4" />
                Import Excel
              </Button>
            </ImportBudgetLinesDialog>

            <CreateBudgetLineDialog
              projectId={projectId}
            >
              <Button className="h-10 rounded-xl px-4">
                <Plus className="mr-2 h-4 w-4" />
                New Expense
              </Button>
            </CreateBudgetLineDialog>
          </div>

          <BudgetLineTable
            projectId={projectId}
          />
        </TabsContent>

        <TabsContent
          value="financial-report"
          className="content-spacing"
        >
          <FinancialReportPage
            projectId={projectId}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
