import Link from "next/link";

import { Building2 } from "lucide-react";

import { Badge } from "@/shared/ui/badge";

import { Project } from "../types/projects.types";

type Props = {
  project: Project;
};

const statusColors = {
  IN_PROGRESS:
    "bg-emerald-100 text-emerald-700 border-emerald-200",

  PLANNING:
    "bg-blue-100 text-blue-700 border-blue-200",

  ON_HOLD:
    "bg-amber-100 text-amber-700 border-amber-200",

  COMPLETED:
    "bg-zinc-200 text-zinc-700 border-zinc-300",
};

const statusLabels = {
  IN_PROGRESS: "Active",
  PLANNING: "Planning",
  ON_HOLD: "On Hold",
  COMPLETED: "Completed",
};

export default function ProjectCard({
  project,
}: Props) {
  return (
    <Link
      href={`/projects/${project.id}`}
      className="dashboard-card block p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="flex items-start justify-between">
        <div className="space-y-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Building2 className="h-7 w-7" />
          </div>

          <div>
            <h3>{project.name}</h3>

            <p className="mt-1 text-sm text-muted-foreground">
              {project.code}
            </p>
          </div>
        </div>

        <Badge
          className={
            statusColors[
              project.status
            ]
          }
        >
          {statusLabels[
            project.status
          ]}
        </Badge>
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Progress
          </span>

          <span className="font-semibold">
            {project.progress}%
          </span>
        </div>

        <div className="h-2.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{
              width: `${project.progress}%`,
            }}
          />
        </div>
      </div>

      <div className="mt-8 border-t pt-4 text-sm text-muted-foreground">
        {project.location}
      </div>
    </Link>
  );
}