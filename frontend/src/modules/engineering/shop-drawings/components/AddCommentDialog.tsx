"use client";

import {
  useState,
} from "react";

import {
  useParams,
} from "next/navigation";

import {
  useQueryClient,
} from "@tanstack/react-query";

import {
  MessageSquare,
} from "lucide-react";

import {
  shopDrawingsService,
} from "../services/shop-drawings.service";

import {
  Button,
} from "@/shared/ui/button";

import {
  Label,
} from "@/shared/ui/label";

import {
  Textarea,
} from "@/shared/ui/textarea";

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

type Props = {
  children: React.ReactNode;

  revisionLabel: string;

  revisionId: string;

  drawingId: string;
};

export default function AddCommentDialog({
  children,
  revisionLabel,
  revisionId,
  drawingId,
}: Props) {
  const [
    open,
    setOpen,
  ] = useState(false);

  const [
    comment,
    setComment,
  ] = useState("");

  const [
    commentType,
    setCommentType,
  ] = useState("");

  const [
    loading,
    setLoading,
  ] = useState(false);

  const params =
    useParams();

  const queryClient =
    useQueryClient();

  async function handleSubmit() {
    if (!comment.trim()) {
      return;
    }

    try {
      setLoading(true);

      const projectId =
        params.id as string;

      await shopDrawingsService.addComment(
        projectId,
        drawingId,
        {
          revisionId,
          content: comment,
          isInternal: true,
        },
      );

      await queryClient.invalidateQueries({
        queryKey: [
          "shop-drawing",
        ],
      });

      setComment("");
      setCommentType("");

      setOpen(false);
    } catch (error) {
      console.error(error);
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

      <DialogContent className="max-w-xl rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            Add Review Comment
          </DialogTitle>

          <p className="text-sm text-muted-foreground">
            Active Revision:
            {" "}
            <span className="font-medium text-foreground">
              {revisionLabel}
            </span>
          </p>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          <div className="grid gap-2">
            <Label>
              Comment Type
            </Label>

            <Select
              value={commentType}
              onValueChange={
                setCommentType
              }
            >
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="internal-review">
                  Internal Review
                </SelectItem>

                <SelectItem value="technical-note">
                  Technical Note
                </SelectItem>

                <SelectItem value="qa-qc">
                  QA/QC Review
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label>
              Review Comment
            </Label>

            <Textarea
              value={comment}
              onChange={(e) =>
                setComment(
                  e.target.value,
                )
              }
              placeholder="Add revision review notes..."
              className="min-h-[180px]"
            />
          </div>

          <div className="flex items-center justify-end gap-3">
            <Button
              variant="outline"
              onClick={() =>
                setOpen(false)
              }
            >
              Cancel
            </Button>

            <Button
              onClick={
                handleSubmit
              }
              disabled={loading}
            >
              <MessageSquare className="mr-2 h-4 w-4" />

              {loading
                ? "Saving..."
                : "Add Comment"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}