"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Button } from "@/shared/ui/button";

import { Input } from "@/shared/ui/input";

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

import { createUser } from "../services/users.service";

type Props = {
  children: React.ReactNode;
};

export default function CreateUserDialog({
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [fullName, setFullName] =
    useState("");

  const [email, setEmail] = useState("");

  const [password, setPassword] =
    useState("");

  const [role, setRole] = useState<
    "ADMIN" | "EMPLOYEE"
  >("EMPLOYEE");

  const [jobTitle, setJobTitle] =
    useState("");

  const [department, setDepartment] =
    useState("");

  const queryClient = useQueryClient();

  function resetForm() {
    setFullName("");
    setEmail("");
    setPassword("");
    setRole("EMPLOYEE");
    setJobTitle("");
    setDepartment("");
  }

  async function handleSubmit() {
    if (!fullName || !email || !password) {
      toast.error(
        "Name, email and password are required",
      );

      return;
    }

    if (password.length < 6) {
      toast.error(
        "Password must be at least 6 characters",
      );

      return;
    }

    try {
      setLoading(true);

      await createUser({
        fullName,
        email,
        password,
        role,
        jobTitle: jobTitle || undefined,
        department:
          department || undefined,
      });

      await queryClient.invalidateQueries({
        queryKey: ["users"],
      });

      toast.success(
        `${fullName} added to the platform`,
      );

      resetForm();

      setOpen(false);
    } catch (error) {
      const message =
        error instanceof Object &&
        "response" in error
          ? (
              error as {
                response?: {
                  data?: {
                    message?: string;
                  };
                };
              }
            ).response?.data?.message
          : undefined;

      toast.error(
        message ??
          "Failed to create user",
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
            Add Team Member
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>Full Name</Label>

            <Input
              value={fullName}
              onChange={(e) =>
                setFullName(
                  e.target.value,
                )
              }
              placeholder="Sara Ali"
            />
          </div>

          <div className="grid gap-2">
            <Label>Email</Label>

            <Input
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              placeholder="sara@construction.com"
            />
          </div>

          <div className="grid gap-2">
            <Label>
              Temporary Password
            </Label>

            <Input
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(
                  e.target.value,
                )
              }
              placeholder="At least 6 characters"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>System Role</Label>

              <Select
                value={role}
                onValueChange={(value) =>
                  setRole(
                    value as
                      | "ADMIN"
                      | "EMPLOYEE",
                  )
                }
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="EMPLOYEE">
                    Employee
                  </SelectItem>

                  <SelectItem value="ADMIN">
                    Admin
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>
                Job Title (optional)
              </Label>

              <Input
                value={jobTitle}
                onChange={(e) =>
                  setJobTitle(
                    e.target.value,
                  )
                }
                placeholder="QA/QC Manager"
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label>
              Department (optional)
            </Label>

            <Input
              value={department}
              onChange={(e) =>
                setDepartment(
                  e.target.value,
                )
              }
            />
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
