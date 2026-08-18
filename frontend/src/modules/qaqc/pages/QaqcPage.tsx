"use client";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/ui/tabs";

import CreateInspectionDialog from "../components/CreateInspectionDialog";

import InspectionTable from "../components/InspectionTable";

import RegisterPage from "./RegisterPage";

import NcrPage from "./NcrPage";

import PunchListPage from "./PunchListPage";

import ChecklistsPage from "./ChecklistsPage";

import ItpPage from "./ItpPage";

type Props = {
  projectId: string;
};

export default function QaqcPage({
  projectId,
}: Props) {
  return (
    <div className="content-spacing">
      <div>
        <h1>QA/QC</h1>

        <p className="text-muted-foreground">
          Inspections, test plans,
          non-conformances and punch lists
        </p>
      </div>

      <Tabs defaultValue="register">
        <div className="overflow-x-auto">
          <TabsList>
            <TabsTrigger value="register">
              Register
            </TabsTrigger>

            <TabsTrigger value="mir">
              Material Inspections
              (MIR)
            </TabsTrigger>

            <TabsTrigger value="wir">
              Work Inspections (WIR)
            </TabsTrigger>

            <TabsTrigger value="itp">
              Test Plans (ITP)
            </TabsTrigger>

            <TabsTrigger value="checklists">
              Quality Checklists
            </TabsTrigger>

            <TabsTrigger value="ncr">
              NCRs
            </TabsTrigger>

            <TabsTrigger value="punch-list">
              Punch List
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent
          value="register"
          className="content-spacing"
        >
          <RegisterPage
            projectId={projectId}
          />
        </TabsContent>

        <TabsContent
          value="mir"
          className="content-spacing"
        >
          <div className="flex justify-end">
            <CreateInspectionDialog
              projectId={projectId}
              kind="mir"
            >
              <Button className="h-10 rounded-xl px-4">
                <Plus className="mr-2 h-4 w-4" />
                New MIR
              </Button>
            </CreateInspectionDialog>
          </div>

          <InspectionTable
            projectId={projectId}
            kind="mir"
          />
        </TabsContent>

        <TabsContent
          value="wir"
          className="content-spacing"
        >
          <div className="flex justify-end">
            <CreateInspectionDialog
              projectId={projectId}
              kind="wir"
            >
              <Button className="h-10 rounded-xl px-4">
                <Plus className="mr-2 h-4 w-4" />
                New WIR
              </Button>
            </CreateInspectionDialog>
          </div>

          <InspectionTable
            projectId={projectId}
            kind="wir"
          />
        </TabsContent>

        <TabsContent
          value="itp"
          className="content-spacing"
        >
          <ItpPage projectId={projectId} />
        </TabsContent>

        <TabsContent
          value="checklists"
          className="content-spacing"
        >
          <ChecklistsPage
            projectId={projectId}
          />
        </TabsContent>

        <TabsContent
          value="ncr"
          className="content-spacing"
        >
          <NcrPage projectId={projectId} />
        </TabsContent>

        <TabsContent
          value="punch-list"
          className="content-spacing"
        >
          <PunchListPage
            projectId={projectId}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
