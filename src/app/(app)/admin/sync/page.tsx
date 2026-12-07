"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import type { SyncOverview } from "@/lib/api/schemas/dto";
import type { SyncRun } from "@/lib/api/schemas/entities";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricTile } from "@/components/shared/MetricTile";
import { StatusChip } from "@/components/shared/StatusChip";
import { DataTable, type DataColumn } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";

export default function AdminSyncPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "sync"],
    queryFn: () => apiClient.get<SyncOverview>("/api/v1/admin/sync"),
  });

  const syncMutation = useMutation({
    mutationFn: () => apiClient.post("/api/v1/admin/sync/run"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "sync"] });
    },
  });

  const runs = data?.runs ?? [];
  const latest = runs[0];

  const columns: DataColumn<SyncRun>[] = [
    {
      key: "started",
      header: "Started",
      render: (r) => <span className="font-mono tabular-nums text-xs">{formatDateTime(r.started_at)}</span>,
    },
    {
      key: "trigger",
      header: "Trigger",
      render: (r) => <span className="capitalize text-sm">{r.trigger}</span>,
    },
    {
      key: "created",
      header: "Created",
      align: "right",
      render: (r) => <span className="font-mono tabular-nums">{r.created_count}</span>,
    },
    {
      key: "updated",
      header: "Updated",
      align: "right",
      render: (r) => <span className="font-mono tabular-nums">{r.updated_count}</span>,
    },
    {
      key: "deactivated",
      header: "Deactivated",
      align: "right",
      render: (r) => <span className="font-mono tabular-nums">{r.deactivated_count}</span>,
    },
    {
      key: "errors",
      header: "Errors",
      align: "right",
      render: (r) => (
        <StatusChip
          status={r.error_count === 0 ? "active" : "past_due"}
          label={String(r.error_count)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Novi AMS Sync Monitor"
        description="One-way nightly member roster sync from Novi AMS into TrustedBid."
        actions={
          <Button onClick={() => syncMutation.mutate()} disabled={syncMutation.isPending}>
            <RefreshCw className={`mr-1.5 h-4 w-4 ${syncMutation.isPending ? "animate-spin" : ""}`} />
            {syncMutation.isPending ? "Syncing..." : "Sync Now"}
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricTile label="Last Sync" value={latest ? formatDateTime(latest.started_at) : "Never"} />
        <MetricTile label="Created (Last Run)" value={latest?.created_count ?? 0} />
        <MetricTile label="Updated (Last Run)" value={latest?.updated_count ?? 0} />
        <MetricTile label="Errors (Last Run)" value={latest?.error_count ?? 0} />
      </div>

      <DataTable
        columns={columns}
        data={runs}
        rowKey={(r) => r.id}
        isLoading={isLoading}
        emptyIcon={<RefreshCw className="h-8 w-8" />}
        emptyTitle="No sync runs recorded"
        emptyDescription="Click Sync Now to run the initial Novi AMS member import."
      />
    </div>
  );
}
