import { FolderOpen } from "lucide-react";

type Props = {
  title?: string;

  description?: string;
};

export default function EmptyState({
  title = "No data found",

  description = "There is currently nothing to display",
}: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border bg-card p-12 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <FolderOpen className="h-8 w-8 text-muted-foreground" />
      </div>

      <h2 className="text-xl font-semibold">
        {title}
      </h2>

      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        {description}
      </p>
    </div>
  );
}