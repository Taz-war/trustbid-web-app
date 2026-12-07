"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import { ClipboardList, Plus, Search } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import type { RfpListItem } from "@/lib/api/schemas/dto";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricTile } from "@/components/shared/MetricTile";
import { StatusChip } from "@/components/shared/StatusChip";
import { DataTable, type DataColumn } from "@/components/shared/DataTable";
import { RfpFormDrawer } from "@/components/pm/RfpFormDrawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate } from "@/lib/format";

export default function PmRfpsPage() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useQueryState("status", { defaultValue: "all" });
  const [search, setSearch] = useQueryState("q", { defaultValue: "" });
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { data: allRfps = [], isLoading } = useQuery({
    queryKey: ["pm", "rfps", "all"],
    queryFn: () => apiClient.get<RfpListItem[]>("/api/v1/pm/rfps"),
  });

  const stats = useMemo(() => {
    const active = allRfps.filter((r) => r.status === "active").length;
    const drafts = allRfps.filter((r) => r.status === "draft").length;
    const totalBids = allRfps.reduce((acc, r) => acc + r.bids_count, 0);
    const awarded = allRfps.filter((r) => Boolean(r.awarded_bid_id)).length;
    return { active, drafts, totalBids, awarded };
  }, [allRfps]);

  const filteredRfps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRfps.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (
        q &&
        !r.title.toLowerCase().includes(q) &&
        !r.property_name.toLowerCase().includes(q) &&
        !r.category_name.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allRfps, statusFilter, search]);

  const columns: DataColumn<RfpListItem>[] = [
    {
      key: "title",
      header: "Project Title",
      render: (rfp) => (
        <Link href={`/pm/rfps/${rfp.id}`} className="font-medium text-primary hover:underline">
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
      key: "bids",
      header: "Bids",
      align: "right",
      render: (rfp) => (
        <span className="text-sm font-mono tabular-nums font-medium">{rfp.bids_count}</span>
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
        title="My RFPs"
        description="Create, publish, and compare bid requests across your properties."
        actions={
          <Button onClick={() => setDrawerOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" />
            Create RFP
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricTile label="Active RFPs" value={stats.active} subLabel="Open for vendor bids" />
        <MetricTile label="Drafts" value={stats.drafts} subLabel="Not yet published" />
        <MetricTile label="Bids Received" value={stats.totalBids} subLabel="Across all RFPs" />
        <MetricTile label="Awarded" value={stats.awarded} subLabel="Contracts recorded" />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
          <TabsList className="bg-card border border-border rounded-md">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="draft">Draft</TabsTrigger>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="closed">Closed</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search RFPs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 bg-card"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredRfps}
        rowKey={(r) => r.id}
        isLoading={isLoading}
        emptyIcon={<ClipboardList className="h-8 w-8" />}
        emptyTitle="No RFPs match your filters"
        emptyDescription="Create a new RFP to notify matching BOMA associate vendors."
        emptyAction={<Button onClick={() => setDrawerOpen(true)}>Create RFP</Button>}
      />

      <RfpFormDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onSaved={(rfp) => router.push(`/pm/rfps/${rfp.id}`)}
      />
    </div>
  );
}
