"use client";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/ui/tabs";

import RegisterPage from "./pages/RegisterPage";

import RequestsPage from "./pages/RequestsPage";

import PurchaseOrdersPage from "./pages/PurchaseOrdersPage";

import QuotationsPage from "./pages/QuotationsPage";

import SuppliersPage from "./pages/SuppliersPage";

type Props = {
  projectId: string;
};

export default function ProcurementPage({
  projectId,
}: Props) {
  return (
    <div className="content-spacing">
      <div>
        <h1>Procurement</h1>

        <p className="text-muted-foreground">
          Requests, RFQs, quotations and
          purchase orders — linked straight
          into Cost Control
        </p>
      </div>

      <Tabs defaultValue="register">
        <div className="overflow-x-auto">
          <TabsList>
            <TabsTrigger value="register">
              Register
            </TabsTrigger>

            <TabsTrigger value="requests">
              Requests
            </TabsTrigger>

            <TabsTrigger value="purchase-orders">
              Purchase Orders
            </TabsTrigger>

            <TabsTrigger value="quotations">
              Quotations
            </TabsTrigger>

            <TabsTrigger value="suppliers">
              Suppliers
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
          value="requests"
          className="content-spacing"
        >
          <RequestsPage
            projectId={projectId}
          />
        </TabsContent>

        <TabsContent
          value="purchase-orders"
          className="content-spacing"
        >
          <PurchaseOrdersPage
            projectId={projectId}
          />
        </TabsContent>

        <TabsContent
          value="quotations"
          className="content-spacing"
        >
          <QuotationsPage
            projectId={projectId}
          />
        </TabsContent>

        <TabsContent
          value="suppliers"
          className="content-spacing"
        >
          <SuppliersPage />
        </TabsContent>
      </Tabs>
    </div>
  );
}
