"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Button } from "@/shared/ui/button";

import { Label } from "@/shared/ui/label";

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

import { addProjectMember } from "../services/projects.service";

import { ProjectRole } from "../types/projects.types";

const ROLES: ProjectRole[] = [
  "PROJECT_MANAGER",
  "TECHNICAL_OFFICE",
  "SITE_ENGINEER",
  "PROCUREMENT",
  "QA_QC",
  "PLANNER",
  "COST_CONTROL",
  "CONTRACTS",
  "ACCOUNTANT",
  "ACCOUNTS_MANAGER",
  "VIEWER",
];

type Props = {
  projectId: string;
  children: React.ReactNode;
};

export default function AddMemberDialog({
  projectId,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [userId, setUserId] = useState("");

  const [projectRole, setProjectRole] =
    useState<ProjectRole | "">("");

  const { data: users = [] } = useUsers();

  const queryClient = useQueryClient();

  async function handleSubmit() {
    if (!userId || !projectRole) {
      toast.error(
        "Select a user and a role",
      );

      return;
    }

    try {
      setLoading(true);

      await addProjectMember(projectId, {
        userId,
        projectRole,
      });

      await queryClient.invalidateQueries({
        queryKey: [
          "project",
          projectId,
          "members",
        ],
      });

      await queryClient.invalidateQueries({
        queryKey: [
          "project",
          projectId,
          "dashboard",
        ],
      });

      toast.success(
        "Member added to project",
      );

      setUserId("");
      setProjectRole("");

      setOpen(false);
    } catch {
      toast.error(
        "Failed to add member (they may already be on this project)",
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

      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            Add Team Member
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>User</Label>

            <Select
              value={userId}
              onValueChange={setUserId}
            >
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Select user" />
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

          <div className="grid gap-2">
            <Label>Project Role</Label>

            <Select
              value={projectRole}
              onValueChange={(value) =>
                setProjectRole(
                  value as ProjectRole,
                )
              }
            >
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Select role" />
              </SelectTrigger>

              <SelectContent>
                {ROLES.map((role) => (
                  <SelectItem
                    key={role}
                    value={role}
                  >
                    {role.replace(
                      /_/g,
                      " ",
                    )}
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
                ? "Adding..."
                : "Add Member"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
