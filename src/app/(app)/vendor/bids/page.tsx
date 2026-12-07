"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import { FileText } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import type { Bid } from "@/lib/api/schemas/entities";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricTile } from "@/components/shared/MetricTile";
import { StatusChip } from "@/components/shared/StatusChip";
import { DataTable, type DataColumn } from "@/components/shared/DataTable";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency, formatDate } from "@/lib/format";

interface VendorBidRow extends Bid {
  rfp_title: string;
  property_name: string;
  due_date: string;
}

export default function VendorBidsPage() {
  const [statusFilter, setStatusFilter] = useQueryState("status", { defaultValue: "all" });

  const { data: bids = [], isLoading } = useQuery({
    queryKey: ["vendor", "bids"],
    queryFn: () => apiClient.get<VendorBidRow[]>("/api/v1/vendor/bids"),
  });

  const stats = useMemo(() => {
    const submitted = bids.length;
    const won = bids.filter((b) => b.status === "awarded");
    const winRate = submitted > 0 ? Math.round((won.length / submitted) * 100) : 0;
    const totalAwarded = won.reduce((acc, b) => acc + b.total_amount, 0);
    return { submitted, wonCount: won.length, winRate, totalAwarded };
  }, [bids]);

  const filtered = useMemo(() => {
    if (statusFilter === "all") return bids;
    return bids.filter((b) => b.status === statusFilter);
  }, [bids, statusFilter]);

  const columns: DataColumn<VendorBidRow>[] = [
    {
      key: "rfp_title",
      header: "RFP",
      render: (b) => (
        <Link href={`/vendor/opportunities/${b.rfp_id}`} className="font-medium text-primary hover:underline">
          {b.rfp_title}
        </Link>
      ),
    },
    {
      key: "property",
      header: "Property",
      render: (b) => <span className="text-sm text-zinc-600">{b.property_name}</span>,
    },
    {
      key: "amount",
      header: "Bid Total",
      align: "right",
      render: (b) => (
        <span className="font-mono tabular-nums font-medium text-primary">
          {formatCurrency(b.total_amount)}
        </span>
      ),
    },
    {
      key: "submitted_at",
      header: "Submitted",
      render: (b) => (
        <span className="text-sm font-mono tabular-nums text-zinc-600">
          {formatDate(b.submitted_at)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Outcome",
      render: (b) => <StatusChip status={b.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Bids & Outcomes"
        description="Track your submitted proposals, contract awards, and chapter ROI."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricTile label="Bids Submitted" value={stats.submitted} />
        <MetricTile label="Awards Won" value={stats.wonCount} />
        <MetricTile label="Win Rate" value={`${stats.winRate}%`} />
        <MetricTile label="Total Awarded" value={formatCurrency(stats.totalAwarded)} />
      </div>

      <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
        <TabsList className="bg-card border border-border rounded-md">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="submitted">Submitted</TabsTrigger>
          <TabsTrigger value="awarded">Awarded</TabsTrigger>
          <TabsTrigger value="not_selected">Not Selected</TabsTrigger>
        </TabsList>
      </Tabs>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(b) => b.id}
        isLoading={isLoading}
        emptyIcon={<FileText className="h-8 w-8" />}
        emptyTitle="No bids found"
        emptyDescription="Browse open opportunities to submit your first bid."
      />
    </div>
  );
}
