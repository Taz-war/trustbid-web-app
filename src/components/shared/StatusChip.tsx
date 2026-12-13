import { cn } from "@/lib/utils";

type ChipVariant = "active" | "pending" | "closed" | "cancelled" | "awarded" | "past_due" | "draft" | "submitted" | "not_selected";

const VARIANT_STYLES: Record<ChipVariant, { bg: string; text: string; dot: string; label?: string }> = {
  active: { bg: "bg-emerald-50 border-emerald-200", text: "text-emerald-800", dot: "bg-emerald-500" },
  pending: { bg: "bg-amber-50 border-amber-200", text: "text-amber-800", dot: "bg-amber-500" },
  past_due: { bg: "bg-amber-50 border-amber-200", text: "text-amber-800", dot: "bg-amber-500", label: "Past Due" },
  draft: { bg: "bg-zinc-100 border-zinc-200", text: "text-zinc-700", dot: "bg-zinc-400" },
  closed: { bg: "bg-slate-100 border-slate-200", text: "text-slate-700", dot: "bg-slate-500" },
  cancelled: { bg: "bg-red-50 border-red-200", text: "text-red-800", dot: "bg-red-500" },
  awarded: { bg: "bg-[#0E3A5D]/10 border-[#0E3A5D]/20", text: "text-[#0E3A5D]", dot: "bg-[#0E3A5D]" },
  submitted: { bg: "bg-sky-50 border-sky-200", text: "text-sky-800", dot: "bg-sky-500" },
  not_selected: { bg: "bg-zinc-100 border-zinc-200", text: "text-zinc-600", dot: "bg-zinc-400", label: "Not Selected" },
};

interface StatusChipProps {
  status: string;
  label?: string;
  className?: string;
}

export function StatusChip({ status, label, className }: StatusChipProps) {
  const safeStatus = status ?? "";
  const lower = safeStatus.toLowerCase();
  const key = (lower as ChipVariant) in VARIANT_STYLES ? (lower as ChipVariant) : "draft";
  const style = VARIANT_STYLES[key];
  const display = label ?? style.label ?? (safeStatus ? safeStatus.charAt(0).toUpperCase() + safeStatus.slice(1).replace(/_/g, " ") : "Unknown");

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium",
        style.bg,
        style.text,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", style.dot)} />
      {display}
    </span>
  );
}
