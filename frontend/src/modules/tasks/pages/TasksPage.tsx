"use client";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";

import TaskBoard from "../components/TaskBoard";

import CreateTaskDialog from "../components/CreateTaskDialog";

type Props = {
  projectId: string;
};

export default function TasksPage({
  projectId,
}: Props) {
  return (
    <div className="content-spacing">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1>Tasks</h1>

          <p className="text-muted-foreground">
            Track work across the project
            team
          </p>
        </div>

        <CreateTaskDialog
          projectId={projectId}
        >
          <Button className="h-11 rounded-xl px-5">
            <Plus className="mr-2 h-4 w-4" />
            Create Task
          </Button>
        </CreateTaskDialog>
      </div>

      <TaskBoard projectId={projectId} />
    </div>
  );
}
