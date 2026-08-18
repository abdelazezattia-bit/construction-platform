"use client";

import DashboardLayout from "@/shared/layouts/DashboardLayout";

import ProjectsPage from "@/modules/projects/pages/ProjectsPage";

export default function Page() {
  return (
    <DashboardLayout>
      <ProjectsPage />
    </DashboardLayout>
  );
}