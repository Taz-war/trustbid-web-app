"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Edit2 } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import type { Tenant } from "@/lib/api/schemas/entities";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricTile } from "@/components/shared/MetricTile";
import { StatusChip } from "@/components/shared/StatusChip";
import { DataTable, type DataColumn } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function OperatorConsolePage() {
  const qc = useQueryClient();
  const { data: tenants = [], isLoading } = useQuery({
    queryKey: ["operator", "tenants"],
    queryFn: () => apiClient.get<Tenant[]>("/api/v1/operator/tenants"),
  });

  const [editing, setEditing] = useState<Tenant | null>(null);
  const [noviDomain, setNoviDomain] = useState("");
  const [graceDays, setGraceDays] = useState("7");
  const [billingStatus, setBillingStatus] = useState<"active" | "past_due" | "suspended">("active");

  const openEdit = (t: Tenant) => {
    setEditing(t);
    setNoviDomain(t.novi_domain ?? "");
    setGraceDays(String(t.grace_period_days));
    setBillingStatus(t.billing_status);
  };

  const saveMutation = useMutation({
    mutationFn: () =>
      apiClient.patch(`/api/v1/operator/tenants/${editing!.id}`, {
        novi_domain: noviDomain || null,
        grace_period_days: Number(graceDays) || 7,
        billing_status: billingStatus,
      }),
    onSuccess: () => {
      setEditing(null);
      qc.invalidateQueries({ queryKey: ["operator", "tenants"] });
      qc.invalidateQueries({ queryKey: ["auth", "session"] });
    },
  });

  const columns: DataColumn<Tenant>[] = [
    {
      key: "name",
      header: "Chapter Name",
      render: (t) => <span className="font-medium text-primary">{t.name}</span>,
    },
    {
      key: "slug",
      header: "Slug",
      render: (t) => <span className="font-mono text-xs text-zinc-600">{t.slug}</span>,
    },
    {
      key: "novi",
      header: "Novi AMS Domain",
      render: (t) => <span className="font-mono text-xs">{t.novi_domain ?? "—"}</span>,
    },
    {
      key: "grace",
      header: "Grace Days",
      align: "right",
      render: (t) => <span className="font-mono tabular-nums">{t.grace_period_days}</span>,
    },
    {
      key: "billing",
      header: "Billing Status",
      render: (t) => <StatusChip status={t.billing_status} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (t) => (
        <Button size="sm" variant="outline" onClick={() => openEdit(t)}>
          <Edit2 className="mr-1.5 h-3.5 w-3.5" />
          Configure
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Global Chapters & Tenant Console"
        description="Provision association chapters, configure Novi AMS domains, and manage subscription status."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricTile label="Active Chapters" value={tenants.filter((t) => t.billing_status === "active").length} />
        <MetricTile label="Past Due" value={tenants.filter((t) => t.billing_status === "past_due").length} />
        <MetricTile label="Suspended" value={tenants.filter((t) => t.billing_status === "suspended").length} />
      </div>

      <DataTable
        columns={columns}
        data={tenants}
        rowKey={(t) => t.id}
        isLoading={isLoading}
        emptyIcon={<Building2 className="h-8 w-8" />}
        emptyTitle="No chapters provisioned"
        emptyDescription="Provision your first BOMA chapter tenant."
      />

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="bg-card border-border rounded-md sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-primary">Configure Chapter: {editing?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="op-novi">Novi AMS Domain</Label>
              <Input id="op-novi" value={noviDomain} onChange={(e) => setNoviDomain(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="op-grace">Grace Period (Days)</Label>
              <Input
                id="op-grace"
                type="number"
                className="font-mono tabular-nums"
                value={graceDays}
                onChange={(e) => setGraceDays(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="op-status">Billing Status</Label>
              <select
                id="op-status"
                value={billingStatus}
                onChange={(e) => setBillingStatus(e.target.value as "active" | "past_due" | "suspended")}
                className="flex h-9 w-full rounded-md border border-border bg-card px-3 text-sm"
              >
                <option value="active">Active</option>
                <option value="past_due">Past Due</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button disabled={saveMutation.isPending} onClick={() => saveMutation.mutate()}>
              Save Configuration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
