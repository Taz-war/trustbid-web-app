import { Card, CardContent } from "@/components/ui/card";

interface MetricTileProps {
  label: string;
  value: string | number;
  subLabel?: string;
}

export function MetricTile({ label, value, subLabel }: MetricTileProps) {
  return (
    <Card className="border-0 ring-1 ring-slate-950/[0.04] bg-white shadow-[0_2px_10px_-3px_rgba(15,23,42,0.06)] hover:shadow-[0_6px_18px_-4px_rgba(15,23,42,0.1)] hover:-translate-y-0.5 transition-all duration-200 rounded-xl py-0">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-slate-500">
            {label}
          </p>
          <span className="h-2 w-2 rounded-full bg-teal-500/80" />
        </div>
        <p className="mt-2.5 text-[26px] leading-none font-semibold tracking-tight font-mono tabular-nums text-slate-900">
          {value}
        </p>
        {subLabel ? <p className="mt-2 text-xs text-slate-400">{subLabel}</p> : null}
      </CardContent>
    </Card>
  );
}
