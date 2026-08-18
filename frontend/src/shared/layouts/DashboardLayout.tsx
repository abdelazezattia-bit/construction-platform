"use client";

import { ReactNode, useState } from "react";

import Sidebar from "@/shared/navigation/Sidebar";
import Topbar from "@/shared/navigation/Topbar";

import { useAuth } from "@/shared/hooks/useAuth";

type Props = {
  children: ReactNode;
};

export default function DashboardLayout({
  children,
}: Props) {
  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const { isChecking } = useAuth();

  if (isChecking) {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-muted/30">
      <Sidebar
        open={sidebarOpen}
        onOpenChange={setSidebarOpen}
      />

      <div className="flex flex-1 flex-col">
        <Topbar
          onMenuClick={() =>
            setSidebarOpen(true)
          }
        />

        <main className="flex-1 p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}