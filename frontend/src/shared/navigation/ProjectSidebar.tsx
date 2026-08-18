"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutGrid,
  FileText,
  Wrench,
  ShoppingCart,
  ShieldCheck,
  BarChart3,
  ClipboardList,
  Users,
} from "lucide-react";

const projectItems = [
  {
    title: "Overview",
    href: "",
    icon: LayoutGrid,
  },
  {
    title: "Documents",
    href: "/documents",
    icon: FileText,
  },
  {
    title: "Engineering",
    href: "/engineering",
    icon: Wrench,
  },
  {
    title: "Procurement",
    href: "/procurement",
    icon: ShoppingCart,
  },
  {
    title: "QA/QC",
    href: "/qaqc",
    icon: ShieldCheck,
  },
  {
    title: "Project Controls",
    href: "/project-controls",
    icon: BarChart3,
  },
  {
    title: "Tasks",
    href: "/tasks",
    icon: ClipboardList,
  },
  {
    title: "Team",
    href: "/team",
    icon: Users,
  },
];

type Props = {
  projectId: string;
};

export default function ProjectSidebar({
  projectId,
}: Props) {
  const pathname = usePathname();

  return (
    <div className="flex gap-2 overflow-x-auto border-b bg-background px-6 py-3">
      {projectItems.map((item) => {
        const href = `/projects/${projectId}${item.href}`;

        const active =
          pathname === href;

        const Icon = item.icon;

        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <Icon className="h-4 w-4" />

            {item.title}
          </Link>
        );
      })}
    </div>
  );
}