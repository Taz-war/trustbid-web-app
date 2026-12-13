"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import type { AdminDashboardResponse } from "@/lib/api/schemas/dto";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricTile } from "@/components/shared/MetricTile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDateTime } from "@/lib/format";

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: () => apiClient.get<AdminDashboardResponse>("/api/v1/admin/dashboard"),
  });

  if (isLoading || !data) {
    return <div className="p-8 text-sm text-muted-foreground">Loading chapter dashboard...</div>;
  }

  const {
    metrics = {} as AdminDashboardResponse["metrics"],
    top_companies = [],
    top_services = [],
    recent_activity = [],
    engagement_chart = [],
  } = data;
  const maxChartVal = Math.max(
    1,
    ...engagement_chart.flatMap((d) => [d.rfps, d.bids])
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Chapter Dashboard"
        description="BOMA/Suburban Chicago activity, bid engagement, and transacted volume."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricTile label="Active PMs (90d)" value={metrics?.active_pms_90d ?? 0} />
        <MetricTile label="Active Vendors (90d)" value={metrics?.active_vendors_90d ?? 0} />
        <MetricTile
          label="RFPs Posted"
          value={metrics?.rfps_ytd ?? 0}
          subLabel={`${metrics?.rfps_mtd ?? 0} month-to-date`}
        />
        <MetricTile
          label="Bids Submitted"
          value={metrics?.bids_ytd ?? 0}
          subLabel={`${metrics?.bids_mtd ?? 0} month-to-date`}
        />
        <MetricTile
          label="Bid Response Rate"
          value={`${Math.round((metrics?.bid_response_rate_90d ?? 0) * 100)}%`}
          subLabel="Rolling 90 days"
        />
        <MetricTile
          label="Bids Awarded"
          value={metrics.bids_awarded_ytd}
          subLabel={`${metrics.bids_awarded_mtd} month-to-date`}
        />
        <MetricTile
          label="Total $ Transacted"
          value={formatCurrency(metrics.total_dollars_transacted)}
          subLabel="Recorded awards"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-border bg-card shadow-sm rounded-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base text-primary">Monthly Engagement (RFPs vs Bids)</CardTitle>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-primary" /> RFPs
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-accent" /> Bids
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-4 h-56 pt-4">
              {engagement_chart.map((pt) => (
                <div key={pt.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <div className="flex items-end gap-1.5 w-full justify-center h-44">
                    <div
                      className="w-5 rounded-t-md bg-gradient-to-t from-[#0F3D6E] to-[#1E5B9E] transition-all duration-200 group-hover:opacity-90"
                      style={{ height: `${Math.round((pt.rfps / maxChartVal) * 100)}%` }}
                      title={`${pt.rfps} RFPs`}
                    />
                    <div
                      className="w-5 rounded-t-md bg-gradient-to-t from-teal-600 to-teal-400 transition-all duration-200 group-hover:opacity-90"
                      style={{ height: `${Math.round((pt.bids / maxChartVal) * 100)}%` }}
                      title={`${pt.bids} Bids`}
                    />
                  </div>
                  <span className="text-xs font-mono text-slate-500">{pt.month}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-border bg-card shadow-sm rounded-md">
            <CardHeader>
              <CardTitle className="text-base text-primary">Top Companies</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              {top_companies.map((c) => (
                <div key={c.name} className="flex items-center justify-between">
                  <span className="truncate text-zinc-700">{c.name}</span>
                  <span className="font-mono tabular-nums font-semibold text-primary">{c.count}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-sm rounded-md">
            <CardHeader>
              <CardTitle className="text-base text-primary">Top Service Categories</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              {top_services.map((s) => (
                <div key={s.name} className="flex items-center justify-between">
                  <span className="truncate text-zinc-700">{s.name}</span>
                  <span className="font-mono tabular-nums font-semibold text-primary">{s.count}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="border-border bg-card shadow-sm rounded-md">
        <CardHeader>
          <CardTitle className="text-base text-primary">Recent Activity Feed</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border">
          {recent_activity.map((ev) => (
            <div key={ev.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
              <span className="text-zinc-700">{ev.summary}</span>
              <span className="text-xs font-mono tabular-nums text-muted-foreground shrink-0">
                {formatDateTime(ev.created_at)}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
