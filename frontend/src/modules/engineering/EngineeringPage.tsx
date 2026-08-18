"use client";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/ui/tabs";

import ShopDrawingsPage from "./shop-drawings/pages/ShopDrawingsPage";

import DocumentRegisterPage from "./docs/pages/DocumentRegisterPage";

import RfiPage from "./docs/pages/RfiPage";

import MethodStatementsPage from "./docs/pages/MethodStatementsPage";

import DesignCalculationsPage from "./docs/pages/DesignCalculationsPage";

import MaterialSubmittalsPage from "./docs/pages/MaterialSubmittalsPage";

import SubmissionPackagesPage from "./docs/pages/SubmissionPackagesPage";

type Props = {
  projectId: string;
};

export default function EngineeringPage({
  projectId,
}: Props) {
  return (
    <div className="content-spacing">
      <div>
        <h1>Engineering</h1>

        <p className="text-muted-foreground">
          Drawings, technical queries and
          design submittals
        </p>
      </div>

      <Tabs defaultValue="document-register">
        <div className="overflow-x-auto">
          <TabsList>
            <TabsTrigger value="document-register">
              Document Register
            </TabsTrigger>

            <TabsTrigger value="shop-drawings">
              Shop Drawings
            </TabsTrigger>

            <TabsTrigger value="rfi">
              RFIs
            </TabsTrigger>

            <TabsTrigger value="method-statements">
              Method Statements
            </TabsTrigger>

            <TabsTrigger value="design-calculations">
              Design Calculations
            </TabsTrigger>

            <TabsTrigger value="material-submittals">
              Material Submittals
            </TabsTrigger>

            <TabsTrigger value="submission-packages">
              Submission Packages
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent
          value="document-register"
          className="content-spacing"
        >
          <DocumentRegisterPage
            projectId={projectId}
          />
        </TabsContent>

        <TabsContent
          value="shop-drawings"
          className="content-spacing"
        >
          <ShopDrawingsPage />
        </TabsContent>

        <TabsContent
          value="rfi"
          className="content-spacing"
        >
          <RfiPage
            projectId={projectId}
          />
        </TabsContent>

        <TabsContent
          value="method-statements"
          className="content-spacing"
        >
          <MethodStatementsPage
            projectId={projectId}
          />
        </TabsContent>

        <TabsContent
          value="design-calculations"
          className="content-spacing"
        >
          <DesignCalculationsPage
            projectId={projectId}
          />
        </TabsContent>

        <TabsContent
          value="material-submittals"
          className="content-spacing"
        >
          <MaterialSubmittalsPage
            projectId={projectId}
          />
        </TabsContent>

        <TabsContent
          value="submission-packages"
          className="content-spacing"
        >
          <SubmissionPackagesPage
            projectId={projectId}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
