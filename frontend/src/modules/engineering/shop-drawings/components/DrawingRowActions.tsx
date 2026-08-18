"use client";

import {
  MoreHorizontal,
  Send,
  Eye,
  CheckCircle,
  XCircle,
} from "lucide-react";

import Link from "next/link";

import {
  useRouter,
} from "next/navigation";

import {
  Button,
} from "@/shared/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

import {
  shopDrawingsService,
} from "../services/shop-drawings.service";

type Props = {
  projectId: string;

  drawingId: string;

  revisionId?: string | null;
};

export default function DrawingRowActions({
  projectId,
  drawingId,
  revisionId,
}: Props) {
  const router =
    useRouter();

  const submitRevision =
    async () => {
      if (!revisionId) {
        alert(
          "No revision found",
        );

        return;
      }

      try {
        await shopDrawingsService.submitRevision(
          projectId,
          drawingId,
          revisionId,
        );

        alert(
          "Revision submitted successfully",
        );

        router.refresh();
      } catch (error) {
        console.error(
          error,
        );

        alert(
          "Failed to submit revision",
        );
      }
    };
    const approveRevision =
  async () => {
    if (!revisionId) {
      alert(
        "No revision found",
      );

      return;
    }

    try {
      await shopDrawingsService.approveRevision(
        projectId,
        drawingId,
        revisionId,
      );

      alert(
        "Revision marked as approved",
      );

      router.refresh();
    } catch (error) {
      console.error(
        error,
      );

      alert(
        "Failed to approve revision",
      );
    }
  };

const rejectRevision =
  async () => {
    if (!revisionId) {
      alert(
        "No revision found",
      );

      return;
    }

    try {
      await shopDrawingsService.markRejected(
        projectId,
        drawingId,
        revisionId,
      );

      alert(
        "Revision marked as rejected",
      );

      router.refresh();
    } catch (error) {
      console.error(
        error,
      );

      alert(
        "Failed to reject revision",
      );
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        asChild
      >
        <Button
          size="icon"
          variant="ghost"
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
      >
        <DropdownMenuItem
          asChild
        >
          <Link
            href={`/projects/${projectId}/engineering/shop-drawings/${drawingId}`}
          >
            <Eye className="mr-2 h-4 w-4" />

            View Drawing
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={
            submitRevision
          }
        >
          <Send className="mr-2 h-4 w-4" />

          Submit Revision
        </DropdownMenuItem>
        <DropdownMenuItem
  onClick={
    approveRevision
  }
>
  <CheckCircle className="mr-2 h-4 w-4" />

  Mark Approved
</DropdownMenuItem>

<DropdownMenuItem
  onClick={
    rejectRevision
  }
>
  <XCircle className="mr-2 h-4 w-4" />

  Mark Rejected
</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}