"use client";

import DashboardLayout from "@/shared/layouts/DashboardLayout";

import EmptyState from "@/shared/ui-states/EmptyState";

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <div className="content-spacing">
        <div>
          <h1>Dashboard</h1>

          <p className="text-muted-foreground">
            Company-wide overview across
            all projects
          </p>
        </div>

        <EmptyState
          title="Company Dashboard Coming Soon"
          description="Cross-project analytics will appear here. For now, open a project from the Projects page to see its live overview."
        />
      </div>
    </DashboardLayout>
  );
}
