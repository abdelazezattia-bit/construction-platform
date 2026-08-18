"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { Building2 } from "lucide-react";

import { Button } from "@/shared/ui/button";

import { Card } from "@/shared/ui/card";

import { Input } from "@/shared/ui/input";

import { Label } from "@/shared/ui/label";

import { toast } from "sonner";

import axiosInstance from "@/shared/lib/axios";

export default function LoginPage() {
  const router = useRouter();

  const [loading, setLoading] =
    useState(false);

  const [email, setEmail] =
    useState(
      "admin@construction.com",
    );

  const [password, setPassword] =
    useState("admin123");

  async function handleLogin(
    e: React.FormEvent,
  ) {
    e.preventDefault();

    try {
      setLoading(true);

      const response =
        await axiosInstance.post(
          "/auth/login",
          {
            email,
            password,
          },
        );

      localStorage.setItem(
        "token",
        response.data.accessToken,
      );

      toast.success(
        "Login successful",
      );

      router.push("/projects");
    } catch (error) {
      console.error(error);

      toast.error(
        "Invalid credentials",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-6">
      <Card className="w-full max-w-md rounded-3xl p-8 shadow-xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/10 text-primary">
            <Building2 className="h-8 w-8" />
          </div>

          <h1>
            Construction Platform
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to continue
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          className="space-y-5"
        >
          <div className="space-y-2">
            <Label>Email</Label>

            <Input
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(
                  e.target.value,
                )
              }
              className="h-11 rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label>Password</Label>

            <Input
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(
                  e.target.value,
                )
              }
              className="h-11 rounded-xl"
            />
          </div>

          <Button
            type="submit"
            className="h-11 w-full rounded-xl"
            disabled={loading}
          >
            {loading
              ? "Signing in..."
              : "Sign In"}
          </Button>
        </form>
      </Card>
    </div>
  );
}