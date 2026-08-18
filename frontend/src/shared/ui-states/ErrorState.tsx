"use client";

import { AlertTriangle } from "lucide-react";

import { Button } from "@/shared/ui/button";

type Props = {
  title?: string;

  description?: string;

  onRetry?: () => void;
};

export default function ErrorState({
  title = "Something went wrong",

  description = "Please try again later",

  onRetry,
}: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border bg-card p-10 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600">
        <AlertTriangle className="h-8 w-8" />
      </div>

      <h2 className="text-xl font-semibold">
        {title}
      </h2>

      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        {description}
      </p>

      {onRetry && (
        <Button
          className="mt-6"
          onClick={onRetry}
        >
          Retry
        </Button>
      )}
    </div>
  );
}