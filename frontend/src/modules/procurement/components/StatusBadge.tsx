import { Badge } from "@/shared/ui/badge";

const REQUEST_STATUS_COLORS: Record<
  string,
  string
> = {
  DRAFT: "bg-zinc-100 text-zinc-700 border-zinc-200",
  PENDING_APPROVAL:
    "bg-amber-100 text-amber-700 border-amber-200",
  APPROVED:
    "bg-emerald-100 text-emerald-700 border-emerald-200",
  REJECTED:
    "bg-red-100 text-red-700 border-red-200",
  RFQ_IN_PROGRESS:
    "bg-blue-100 text-blue-700 border-blue-200",
  ORDERED:
    "bg-indigo-100 text-indigo-700 border-indigo-200",
  CLOSED:
    "bg-zinc-200 text-zinc-700 border-zinc-300",
};

const RFQ_STATUS_COLORS: Record<
  string,
  string
> = {
  DRAFT: "bg-zinc-100 text-zinc-700 border-zinc-200",
  SENT: "bg-blue-100 text-blue-700 border-blue-200",
  CLOSED:
    "bg-zinc-200 text-zinc-700 border-zinc-300",
};

const QUOTATION_STATUS_COLORS: Record<
  string,
  string
> = {
  PENDING:
    "bg-zinc-100 text-zinc-700 border-zinc-200",
  RECEIVED:
    "bg-blue-100 text-blue-700 border-blue-200",
  SELECTED:
    "bg-emerald-100 text-emerald-700 border-emerald-200",
  REJECTED:
    "bg-red-100 text-red-700 border-red-200",
};

const PO_STATUS_COLORS: Record<string, string> =
  {
    DRAFT: "bg-zinc-100 text-zinc-700 border-zinc-200",
    PENDING_APPROVAL:
      "bg-amber-100 text-amber-700 border-amber-200",
    APPROVED:
      "bg-blue-100 text-blue-700 border-blue-200",
    REJECTED:
      "bg-red-100 text-red-700 border-red-200",
    ISSUED:
      "bg-indigo-100 text-indigo-700 border-indigo-200",
    DELIVERED:
      "bg-emerald-100 text-emerald-700 border-emerald-200",
    CLOSED:
      "bg-zinc-200 text-zinc-700 border-zinc-300",
  };

export const STATUS_COLOR_MAPS = {
  request: REQUEST_STATUS_COLORS,
  rfq: RFQ_STATUS_COLORS,
  quotation: QUOTATION_STATUS_COLORS,
  purchaseOrder: PO_STATUS_COLORS,
};

type Props = {
  status: string;
  domain: keyof typeof STATUS_COLOR_MAPS;
};

export default function StatusBadge({
  status,
  domain,
}: Props) {
  return (
    <Badge
      className={
        STATUS_COLOR_MAPS[domain][status] ??
        "bg-zinc-100 text-zinc-700 border-zinc-200"
      }
    >
      {status.replace(/_/g, " ")}
    </Badge>
  );
}
