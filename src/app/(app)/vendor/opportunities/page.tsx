"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import { FolderKanban, Search } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import type { RfpListItem } from "@/lib/api/schemas/dto";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricTile } from "@/components/shared/MetricTile";
import { StatusChip } from "@/components/shared/StatusChip";
import { DataTable, type DataColumn } from "@/components/shared/DataTable";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/format";

export default function VendorOpportunitiesPage() {
  const [search, setSearch] = useQueryState("q", { defaultValue: "" });
  const [now] = useState(() => Date.now());

  const { data: opportunities = [], isLoading } = useQuery({
    queryKey: ["vendor", "opportunities"],
    queryFn: () => apiClient.get<RfpListItem[]>("/api/v1/vendor/opportunities"),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return opportunities;
    return opportunities.filter(
      (o) =>
        o.title.toLowerCase().includes(q) ||
        o.property_name.toLowerCase().includes(q) ||
        o.category_name.toLowerCase().includes(q)
    );
  }, [opportunities, search]);

  const columns: DataColumn<RfpListItem>[] = [
    {
      key: "title",
      header: "RFP Title",
      render: (rfp) => (
        <Link
          href={`/vendor/opportunities/${rfp.id}`}
          className="font-medium text-primary hover:underline"
        >
          {rfp.title}
        </Link>
      ),
    },
    {
      key: "property",
      header: "Property",
      render: (rfp) => <span className="text-sm text-zinc-600">{rfp.property_name}</span>,
    },
    {
      key: "category",
      header: "Category",
      render: (rfp) => <span className="text-sm text-zinc-600">{rfp.category_name}</span>,
    },
    {
      key: "due_date",
      header: "Due Date",
      render: (rfp) => (
        <span className="text-sm font-mono tabular-nums text-zinc-600">
          {formatDate(rfp.due_date)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (rfp) => <StatusChip status={rfp.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Opportunities"
        description="Open RFPs matching your company's service categories."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricTile
          label="Open Opportunities"
          value={opportunities.length}
          subLabel="Matching your categories"
        />
        <MetricTile
          label="Due Within 7 Days"
          value={
            opportunities.filter((o) => {
              const diff = new Date(o.due_date).getTime() - now;
              return diff > 0 && diff <= 7 * 24 * 60 * 60 * 1000;
            }).length
          }
          subLabel="Upcoming deadlines"
        />
        <MetricTile
          label="Total Bids Across Feed"
          value={opportunities.reduce((a, b) => a + b.bids_count, 0)}
          subLabel="Chapter activity"
        />
      </div>

      <div className="flex justify-end">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search opportunities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 bg-card"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(r) => r.id}
        isLoading={isLoading}
        emptyIcon={<FolderKanban className="h-8 w-8" />}
        emptyTitle="No open opportunities"
        emptyDescription="When Property Managers publish RFPs in your service categories, they will appear here."
      />
    </div>
  );
}
