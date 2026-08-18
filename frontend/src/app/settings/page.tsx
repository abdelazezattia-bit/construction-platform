"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import DashboardLayout from "@/shared/layouts/DashboardLayout";

import { Badge } from "@/shared/ui/badge";

import { Button } from "@/shared/ui/button";

import { Input } from "@/shared/ui/input";

import { Label } from "@/shared/ui/label";

import LoadingState from "@/shared/ui-states/LoadingState";

import { useCurrentUser } from "@/modules/users/hooks/useCurrentUser";

import { updateMyProfile } from "@/modules/users/services/users.service";

export default function SettingsRoute() {
  const router = useRouter();

  const queryClient = useQueryClient();

  const { data: user, isLoading } =
    useCurrentUser();

  const [saving, setSaving] =
    useState(false);

  const [fullName, setFullName] =
    useState("");

  const [jobTitle, setJobTitle] =
    useState("");

  const [department, setDepartment] =
    useState("");

  const [phone, setPhone] = useState("");

  const [
    changingPassword,
    setChangingPassword,
  ] = useState(false);

  const [newPassword, setNewPassword] =
    useState("");

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState("");

  useEffect(() => {
    if (!user) return;

    setFullName(user.fullName);
    setJobTitle(user.jobTitle ?? "");
    setDepartment(
      user.department ?? "",
    );
    setPhone(user.phone ?? "");
  }, [user]);

  function handleLogout() {
    localStorage.removeItem("token");

    router.push("/login");
  }

  async function handleSaveProfile() {
    try {
      setSaving(true);

      await updateMyProfile({
        fullName,
        jobTitle: jobTitle || undefined,
        department:
          department || undefined,
        phone: phone || undefined,
      });

      await queryClient.invalidateQueries({
        queryKey: ["current-user"],
      });

      toast.success("Profile updated");
    } catch {
      toast.error(
        "Failed to update profile",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword() {
    if (newPassword.length < 6) {
      toast.error(
        "Password must be at least 6 characters",
      );

      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error(
        "Passwords do not match",
      );

      return;
    }

    try {
      setChangingPassword(true);

      await updateMyProfile({
        password: newPassword,
      });

      toast.success(
        "Password changed successfully",
      );

      setNewPassword("");
      setConfirmPassword("");
    } catch {
      toast.error(
        "Failed to change password",
      );
    } finally {
      setChangingPassword(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="content-spacing">
        <div>
          <h1>Settings</h1>

          <p className="text-muted-foreground">
            Your account details
          </p>
        </div>

        {isLoading && <LoadingState />}

        {user && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="dashboard-card p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary">
                  {user.fullName
                    .split(" ")
                    .map(
                      (part) => part[0],
                    )
                    .slice(0, 2)
                    .join("")}
                </div>

                <div>
                  <p className="text-lg font-semibold">
                    {user.fullName}
                  </p>

                  <p className="text-sm text-muted-foreground">
                    {user.email}
                  </p>
                </div>

                <Badge className="ml-auto">
                  {user.role}
                </Badge>
              </div>

              <div className="mt-6 grid gap-4">
                <div className="grid gap-2">
                  <Label>
                    Full Name
                  </Label>

                  <Input
                    value={fullName}
                    onChange={(e) =>
                      setFullName(
                        e.target.value,
                      )
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>
                      Job Title
                    </Label>

                    <Input
                      value={jobTitle}
                      onChange={(e) =>
                        setJobTitle(
                          e.target
                            .value,
                        )
                      }
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label>
                      Department
                    </Label>

                    <Input
                      value={
                        department
                      }
                      onChange={(e) =>
                        setDepartment(
                          e.target
                            .value,
                        )
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>
                      Phone
                    </Label>

                    <Input
                      value={phone}
                      onChange={(e) =>
                        setPhone(
                          e.target
                            .value,
                        )
                      }
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label>
                      Employee Code
                    </Label>

                    <Input
                      value={
                        user.employeeCode ??
                        ""
                      }
                      disabled
                      placeholder="Assigned by admin"
                    />
                  </div>
                </div>

                <div>
                  <Button
                    onClick={
                      handleSaveProfile
                    }
                    disabled={saving}
                    className="h-11 rounded-xl"
                  >
                    {saving
                      ? "Saving..."
                      : "Save Profile"}
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <div className="dashboard-card p-6">
                <h3 className="mb-4 font-semibold">
                  Change Password
                </h3>

                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <Label>
                      New Password
                    </Label>

                    <Input
                      type="password"
                      value={
                        newPassword
                      }
                      onChange={(e) =>
                        setNewPassword(
                          e.target
                            .value,
                        )
                      }
                      placeholder="At least 6 characters"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label>
                      Confirm New
                      Password
                    </Label>

                    <Input
                      type="password"
                      value={
                        confirmPassword
                      }
                      onChange={(e) =>
                        setConfirmPassword(
                          e.target
                            .value,
                        )
                      }
                    />
                  </div>

                  <div>
                    <Button
                      variant="outline"
                      className="h-11 rounded-xl"
                      onClick={
                        handleChangePassword
                      }
                      disabled={
                        changingPassword ||
                        !newPassword
                      }
                    >
                      {changingPassword
                        ? "Changing..."
                        : "Change Password"}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="dashboard-card p-6">
                <h3 className="mb-2 font-semibold">
                  Session
                </h3>

                <p className="mb-4 text-sm text-muted-foreground">
                  Sign out of your
                  account on this
                  device.
                </p>

                <Button
                  variant="outline"
                  className="h-11 rounded-xl"
                  onClick={handleLogout}
                >
                  Log Out
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
