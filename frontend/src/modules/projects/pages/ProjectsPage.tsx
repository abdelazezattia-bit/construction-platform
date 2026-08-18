"use client";

import { useState } from "react";

import {
  Plus,
  Search,
} from "lucide-react";

import { Button } from "@/shared/ui/button";

import { Input } from "@/shared/ui/input";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

import LoadingState from "@/shared/ui-states/LoadingState";

import ErrorState from "@/shared/ui-states/ErrorState";

import EmptyState from "@/shared/ui-states/EmptyState";

import ProjectCard from "../components/ProjectCard";

import CreateProjectDialog from "../components/CreateProjectDialog";

import { useProjects } from "../hooks/useProjects";

import { ProjectStatus } from "../types/projects.types";

import { useCurrentUser } from "@/modules/users/hooks/useCurrentUser";

export default function ProjectsPage() {
  const {
    data: projects,
    isLoading,
    isError,
    refetch,
  } = useProjects();

  const { data: currentUser } =
    useCurrentUser();

  const isAdmin =
    currentUser?.role === "ADMIN";

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<ProjectStatus | "all">(
      "all",
    );

  if (isLoading) {
    return <LoadingState />;
  }

  if (isError) {
    return (
      <ErrorState
        onRetry={refetch}
      />
    );
  }

  if (!projects?.length) {
    return (
      <div className="content-spacing">
        <EmptyState
          title="No Projects Found"
          description="Create your first project to start managing your construction workflows."
        />

        {isAdmin && (
          <div className="flex justify-center">
            <CreateProjectDialog>
              <Button className="h-11 rounded-xl px-5">
                <Plus className="mr-2 h-4 w-4" />
                Create Project
              </Button>
            </CreateProjectDialog>
          </div>
        )}
      </div>
    );
  }

  const filteredProjects = projects.filter(
    (project) => {
      const matchesSearch =
        !search ||
        project.name
          .toLowerCase()
          .includes(
            search.toLowerCase(),
          ) ||
        project.code
          .toLowerCase()
          .includes(
            search.toLowerCase(),
          );

      const matchesStatus =
        statusFilter === "all" ||
        project.status === statusFilter;

      return (
        matchesSearch && matchesStatus
      );
    },
  );

  return (
    <div className="content-spacing">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1>Projects</h1>

          <p className="text-muted-foreground">
            Manage all construction
            projects
          </p>
        </div>

        {isAdmin && (
          <CreateProjectDialog>
            <Button className="h-11 rounded-xl px-5">
              <Plus className="mr-2 h-4 w-4" />

              Create Project
            </Button>
          </CreateProjectDialog>
        )}
      </div>

      <div className="dashboard-card p-4">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              placeholder="Search projects..."
              className="h-11 rounded-xl pl-10"
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value,
                )
              }
            />
          </div>

          <Select
            value={statusFilter}
            onValueChange={(value) =>
              setStatusFilter(
                value as
                  | ProjectStatus
                  | "all",
              )
            }
          >
            <SelectTrigger className="h-11 w-full rounded-xl lg:w-[220px]">
              <SelectValue placeholder="Project Status" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">
                All Projects
              </SelectItem>

              <SelectItem value="IN_PROGRESS">
                Active
              </SelectItem>

              <SelectItem value="PLANNING">
                Planning
              </SelectItem>

              <SelectItem value="ON_HOLD">
                On Hold
              </SelectItem>

              <SelectItem value="COMPLETED">
                Completed
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {!filteredProjects.length && (
        <EmptyState
          title="No Matching Projects"
          description="Try a different search term or status filter."
        />
      )}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredProjects.map(
          (project) => (
            <ProjectCard
              key={project.id}
              project={project}
            />
          ),
        )}
      </div>
    </div>
  );
}
