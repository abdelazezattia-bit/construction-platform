"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Button } from "@/shared/ui/button";

import { Input } from "@/shared/ui/input";

import { Label } from "@/shared/ui/label";

import { Textarea } from "@/shared/ui/textarea";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

import { useUsers } from "@/modules/users/hooks/useUsers";

import { tasksService } from "../services/tasks.service";

import {
  TaskDepartment,
  TaskPriority,
} from "../types/tasks.types";

const PRIORITIES: TaskPriority[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
];

const DEPARTMENTS: TaskDepartment[] = [
  "SITE",
  "TECHNICAL_OFFICE",
  "PROCUREMENT",
  "CONTRACTS",
  "COST_CONTROL",
  "PLANNING",
  "ESTIMATION",
  "QA_QC",
  "HSE",
  "FINANCE",
  "HR",
  "IT",
  "GENERAL",
];

type Props = {
  projectId: string;
  children: React.ReactNode;
};

export default function CreateTaskDialog({
  projectId,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [title, setTitle] = useState("");

  const [description, setDescription] =
    useState("");

  const [priority, setPriority] =
    useState<TaskPriority>("MEDIUM");

  const [department, setDepartment] =
    useState<TaskDepartment>("GENERAL");

  const [startDate, setStartDate] =
    useState("");

  const [dueDate, setDueDate] = useState("");

  const [assignedToId, setAssignedToId] =
    useState("");

  const { data: users = [] } = useUsers();

  const queryClient = useQueryClient();

  function resetForm() {
    setTitle("");
    setDescription("");
    setPriority("MEDIUM");
    setDepartment("GENERAL");
    setStartDate("");
    setDueDate("");
    setAssignedToId("");
  }

  async function handleSubmit() {
    if (!title) {
      toast.error("Title is required");

      return;
    }

    try {
      setLoading(true);

      await tasksService.createTask(
        projectId,
        {
          title,
          description:
            description || undefined,
          priority,
          department,
          startDate: startDate
            ? new Date(
                startDate,
              ).toISOString()
            : undefined,
          dueDate: dueDate
            ? new Date(
                dueDate,
              ).toISOString()
            : undefined,
          assignedToId:
            assignedToId || undefined,
        },
      );

      await queryClient.invalidateQueries({
        queryKey: ["tasks", projectId],
      });

      await queryClient.invalidateQueries({
        queryKey: [
          "project",
          projectId,
          "dashboard",
        ],
      });

      toast.success(
        "Task created successfully",
      );

      resetForm();

      setOpen(false);
    } catch {
      toast.error(
        "Failed to create task",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>

      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            Create Task
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>Title</Label>

            <Input
              placeholder="Submit Design Drawings DD-210"
              value={title}
              onChange={(e) =>
                setTitle(e.target.value)
              }
            />
          </div>

          <div className="grid gap-2">
            <Label>
              Description (optional)
            </Label>

            <Textarea
              value={description}
              onChange={(e) =>
                setDescription(
                  e.target.value,
                )
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Priority</Label>

              <Select
                value={priority}
                onValueChange={(value) =>
                  setPriority(
                    value as TaskPriority,
                  )
                }
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  {PRIORITIES.map(
                    (item) => (
                      <SelectItem
                        key={item}
                        value={item}
                      >
                        {item}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>Department</Label>

              <Select
                value={department}
                onValueChange={(value) =>
                  setDepartment(
                    value as TaskDepartment,
                  )
                }
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  {DEPARTMENTS.map(
                    (item) => (
                      <SelectItem
                        key={item}
                        value={item}
                      >
                        {item.replace(
                          /_/g,
                          " ",
                        )}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>
                Start Date (optional)
              </Label>

              <Input
                type="date"
                value={startDate}
                onChange={(e) =>
                  setStartDate(
                    e.target.value,
                  )
                }
              />
            </div>

            <div className="grid gap-2">
              <Label>
                Due Date (optional)
              </Label>

              <Input
                type="date"
                value={dueDate}
                onChange={(e) =>
                  setDueDate(
                    e.target.value,
                  )
                }
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label>
              Assign To (optional)
            </Label>

            <Select
              value={assignedToId}
              onValueChange={
                setAssignedToId
              }
            >
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Unassigned" />
              </SelectTrigger>

              <SelectContent>
                {users.map((user) => (
                  <SelectItem
                    key={user.id}
                    value={user.id}
                  >
                    {user.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() =>
                setOpen(false)
              }
            >
              Cancel
            </Button>

            <Button
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading
                ? "Creating..."
                : "Create Task"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
