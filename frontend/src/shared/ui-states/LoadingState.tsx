import {
  Skeleton,
} from "@/shared/ui/skeleton";

export default function LoadingState() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-52 rounded-xl" />

      <Skeleton className="h-28 rounded-2xl" />

      <Skeleton className="h-28 rounded-2xl" />

      <Skeleton className="h-28 rounded-2xl" />
    </div>
  );
}