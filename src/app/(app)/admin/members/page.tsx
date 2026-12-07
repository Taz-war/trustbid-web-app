"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import { Upload, Users } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import type { AccessRequest, User } from "@/lib/api/schemas/entities";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusChip } from "@/components/shared/StatusChip";
import { DataTable, type DataColumn } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate } from "@/lib/format";

interface MemberRow extends User {
  organization_name: string;
}

export default function AdminMembersPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useQueryState("tab", { defaultValue: "pending" });

  const { data: requests = [], isLoading: reqLoading } = useQuery({
    queryKey: ["admin", "access-requests", tab],
    queryFn: () => apiClient.get<AccessRequest[]>("/api/v1/admin/access-requests", { status: tab }),
    enabled: tab !== "directory",
  });

  const { data: members = [], isLoading: memLoading } = useQuery({
    queryKey: ["admin", "members"],
    queryFn: () => apiClient.get<MemberRow[]>("/api/v1/admin/members"),
    enabled: tab === "directory",
  });

  const reviewMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "approve" | "decline" }) =>
      apiClient.post(`/api/v1/admin/access-requests/${id}/${action}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "access-requests"] });
      qc.invalidateQueries({ queryKey: ["admin", "members"] });
    },
  });

  const toggleMemberMutation = useMutation({
    mutationFn: (id: string) => apiClient.post(`/api/v1/admin/members/${id}/deactivate`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "members"] });
    },
  });

  const requestColumns: DataColumn<AccessRequest>[] = [
    {
      key: "company",
      header: "Company",
      render: (r) => <span className="font-medium text-primary">{r.company_name}</span>,
    },
    {
      key: "contact",
      header: "Contact",
      render: (r) => (
        <div className="text-sm">
          <p className="font-medium">{r.contact_name}</p>
          <p className="text-xs text-muted-foreground">{r.email}</p>
        </div>
      ),
    },
    {
      key: "role",
      header: "Requested Role",
      render: (r) => <span className="text-sm">{r.requested_role === "PM" ? "Property Manager" : "Vendor"}</span>,
    },
    {
      key: "date",
      header: "Requested",
      render: (r) => <span className="text-sm font-mono tabular-nums">{formatDate(r.created_at)}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (r) => <StatusChip status={r.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (r) =>
        r.status === "pending" ? (
          <div className="inline-flex gap-2">
            <Button
              size="sm"
              onClick={() => reviewMutation.mutate({ id: r.id, action: "approve" })}
              disabled={reviewMutation.isPending}
            >
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => reviewMutation.mutate({ id: r.id, action: "decline" })}
              disabled={reviewMutation.isPending}
            >
              Decline
            </Button>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">Reviewed</span>
        ),
    },
  ];

  const memberColumns: DataColumn<MemberRow>[] = [
    {
      key: "name",
      header: "Member",
      render: (u) => (
        <div className="text-sm">
          <p className="font-medium text-primary">
            {u.first_name} {u.last_name}
          </p>
          <p className="text-xs text-muted-foreground">{u.email}</p>
        </div>
      ),
    },
    {
      key: "org",
      header: "Company",
      render: (u) => <span className="text-sm">{u.organization_name}</span>,
    },
    {
      key: "role",
      header: "Role",
      render: (u) => <span className="text-xs font-mono uppercase">{u.role}</span>,
    },
    {
      key: "last_login",
      header: "Last Login",
      render: (u) => <span className="text-sm font-mono tabular-nums">{formatDate(u.last_login_at)}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (u) => <StatusChip status={u.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (u) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => toggleMemberMutation.mutate(u.id)}
          disabled={toggleMemberMutation.isPending}
        >
          {u.status === "active" ? "Deactivate" : "Reactivate"}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Member Access & Directory"
        description="Review pending chapter access requests and manage PM/Vendor accounts."
        actions={
          <Link
            href="/admin/members/import"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Upload className="mr-1.5 h-4 w-4" />
            Bulk CSV Import
          </Link>
        }
      />

      <Tabs value={tab} onValueChange={(v) => setTab(v)}>
        <TabsList className="bg-card border border-border rounded-md">
          <TabsTrigger value="pending">Pending Requests</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="declined">Declined</TabsTrigger>
          <TabsTrigger value="all">All Requests</TabsTrigger>
          <TabsTrigger value="directory">Member Directory</TabsTrigger>
        </TabsList>
      </Tabs>

      {tab === "directory" ? (
        <DataTable
          columns={memberColumns}
          data={members}
          rowKey={(u) => u.id}
          isLoading={memLoading}
          emptyIcon={<Users className="h-8 w-8" />}
          emptyTitle="No members found"
          emptyDescription="Import a CSV or approve access requests to populate the directory."
        />
      ) : (
        <DataTable
          columns={requestColumns}
          data={requests}
          rowKey={(r) => r.id}
          isLoading={reqLoading}
          emptyIcon={<Users className="h-8 w-8" />}
          emptyTitle="No access requests in this queue"
          emptyDescription="New member requests will appear here for BOMA Team review."
        />
      )}
    </div>
  );
}
