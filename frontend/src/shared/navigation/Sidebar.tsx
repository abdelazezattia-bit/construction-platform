"use client";

import Link from "next/link";

import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  FolderKanban,
  CalendarDays,
  Bell,
  Users,
  Settings,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/shared/ui/sheet";

import { useCurrentUser } from "@/modules/users/hooks/useCurrentUser";

const navigationItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Projects",
    href: "/projects",
    icon: FolderKanban,
  },
  {
    title: "Calendar",
    href: "/calendar",
    icon: CalendarDays,
  },
  {
    title: "Notifications",
    href: "/notifications",
    icon: Bell,
  },
  {
    title: "Users",
    href: "/users",
    icon: Users,
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
  },
];

type SidebarProps = {
  open?: boolean;

  onOpenChange?: (
    open: boolean,
  ) => void;
};

export default function Sidebar({
  open,
  onOpenChange,
}: SidebarProps) {
  const pathname = usePathname();

  const { data: currentUser } =
    useCurrentUser();

  const initials = (
    currentUser?.fullName ?? "?"
  )
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

  const SidebarContent = (
    <div className="flex h-full flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <div className="border-b border-sidebar-border px-6 py-5">
        <h2 className="text-lg font-semibold text-white">
          Construction Platform
        </h2>

        <p className="text-sm text-sidebar-foreground/70">
          Enterprise Management
          System
        </p>
      </div>

      <div className="flex-1 space-y-2 p-4">
        {navigationItems.map(
          (item) => {
            const Icon = item.icon;

            const active =
              pathname ===
              item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 hover:bg-sidebar-accent hover:text-white ${
                  active
                    ? "bg-white/10 text-white shadow-sm"
                    : "text-sidebar-foreground/80"
                }`}
              >
                <Icon className="h-5 w-5" />

                {item.title}
              </Link>
            );
          },
        )}
      </div>

      <div className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white">
            {initials}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">
              {currentUser?.fullName ??
                "…"}
            </p>

            <p className="truncate text-xs text-sidebar-foreground/60">
              {currentUser?.jobTitle ??
                (currentUser?.role ===
                "ADMIN"
                  ? "System Admin"
                  : "Employee")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden h-screen w-72 lg:block">
        {SidebarContent}
      </aside>

      <Sheet
        open={open}
        onOpenChange={
          onOpenChange
        }
      >
        <SheetContent
          side="left"
          className="w-72 border-none p-0"
        >
          <SheetTitle className="hidden">
            Sidebar Navigation
          </SheetTitle>

          {SidebarContent}
        </SheetContent>
      </Sheet>
    </>
  );
}