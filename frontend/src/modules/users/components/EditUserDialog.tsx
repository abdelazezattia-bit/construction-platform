"use client";

import { useEffect, useState } from "react";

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

import { updateUser } from "../services/users.service";

import { AppUser } from "../types/users.types";

type Props = {
  user: AppUser;
  children: React.ReactNode;
};

export default function EditUserDialog({
  user,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [fullName, setFullName] = useState(
    user.fullName,
  );

  const [role, setRole] = useState<
    "ADMIN" | "EMPLOYEE"
  >(user.role);

  const [jobTitle, setJobTitle] = useState(
    user.jobTitle ?? "",
  );

  const [department, setDepartment] =
    useState(user.department ?? "");

  const [phone, setPhone] = useState(
    user.phone ?? "",
  );

  const [employeeCode, setEmployeeCode] =
    useState(user.employeeCode ?? "");

  const [isActive, setIsActive] = useState<
    "true" | "false"
  >(user.isActive ? "true" : "false");

  const [newPassword, setNewPassword] =
    useState("");

  const queryClient = useQueryClient();

  useEffect(() => {
    if (!open) return;

    setFullName(user.fullName);
    setRole(user.role);
    setJobTitle(user.jobTitle ?? "");
    setDepartment(
      user.department ?? "",
    );
    setPhone(user.phone ?? "");
    setEmployeeCode(
      user.employeeCode ?? "",
    );
    setIsActive(
      user.isActive ? "true" : "false",
    );
    setNewPassword("");
  }, [open, user]);

  async function handleSubmit() {
    if (
      newPassword &&
      newPassword.length < 6
    ) {
      toast.error(
        "New password must be at least 6 characters",
      );

      return;
    }

    try {
      setLoading(true);

      await updateUser(user.id, {
        fullName,
        role,
        jobTitle: jobTitle || undefined,
        department:
          department || undefined,
        phone: phone || undefined,
        employeeCode:
          employeeCode || undefined,
        isActive: isActive === "true",
        password:
          newPassword || undefined,
      });

      await queryClient.invalidateQueries({
        queryKey: ["users"],
      });

      toast.success(
        `${fullName} updated`,
      );

      setOpen(false);
    } catch {
      toast.error(
        "Failed to update user",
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
            Edit {user.fullName}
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
            />
          </div>

          <div className="grid gap-2">
            <Label>
              Email (cannot be changed)
            </Label>

            <Input
              value={user.email}
              disabled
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
                Account Status
              </Label>

              <Select
                value={isActive}
                onValueChange={(value) =>
                  setIsActive(
                    value as
                      | "true"
                      | "false",
                  )
                }
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="true">
                    Active
                  </SelectItem>

                  <SelectItem value="false">
                    Inactive
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Job Title</Label>

              <Input
                value={jobTitle}
                onChange={(e) =>
                  setJobTitle(
                    e.target.value,
                  )
                }
              />
            </div>

            <div className="grid gap-2">
              <Label>Department</Label>

              <Input
                value={department}
                onChange={(e) =>
                  setDepartment(
                    e.target.value,
                  )
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Phone</Label>

              <Input
                value={phone}
                onChange={(e) =>
                  setPhone(
                    e.target.value,
                  )
                }
              />
            </div>

            <div className="grid gap-2">
              <Label>
                Employee Code
              </Label>

              <Input
                value={employeeCode}
                onChange={(e) =>
                  setEmployeeCode(
                    e.target.value,
                  )
                }
              />
            </div>
          </div>

          <div className="grid gap-2 border-t pt-4">
            <Label>
              Reset Password (optional)
            </Label>

            <Input
              type="password"
              value={newPassword}
              onChange={(e) =>
                setNewPassword(
                  e.target.value,
                )
              }
              placeholder="Leave blank to keep current password"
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
                ? "Saving..."
                : "Save Changes"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
