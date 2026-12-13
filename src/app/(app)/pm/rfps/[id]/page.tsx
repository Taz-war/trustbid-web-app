"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, BarChart3, Edit2, FileText } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import type { RfpDetail } from "@/lib/api/schemas/dto";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusChip } from "@/components/shared/StatusChip";
import { MetricTile } from "@/components/shared/MetricTile";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { CalendarExport } from "@/components/shared/CalendarExport";
import { RfpFormDrawer } from "@/components/pm/RfpFormDrawer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";

export default function PmRfpDetailPage() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();

  const [editOpen, setEditOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"close" | "cancel" | null>(null);

  const { data: rfp, isLoading } = useQuery({
    queryKey: ["pm", "rfps", id],
    queryFn: () => apiClient.get<RfpDetail>(`/api/v1/pm/rfps/${id}`),
  });

  const actionMutation = useMutation({
    mutationFn: (action: "publish" | "close" | "cancel") =>
      apiClient.post<RfpDetail>(`/api/v1/pm/rfps/${id}/${action}`),
    onSuccess: (updated) => {
      setConfirmAction(null);
      qc.setQueryData(["pm", "rfps", id], updated);
      qc.invalidateQueries({ queryKey: ["pm", "rfps"] });
    },
  });

  if (isLoading || !rfp) {
    return <div className="p-8 text-sm text-muted-foreground">Loading RFP details...</div>;
  }

  return (
    <div className="space-y-6">
      <Link
        href="/pm/rfps"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to My RFPs
      </Link>

      <PageHeader
        title={rfp.title}
        description={`${rfp.property_name} · ${rfp.category_name}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusChip status={rfp.status} />
            {rfp.status === "draft" ? (
              <>
                <Button variant="outline" onClick={() => setEditOpen(true)}>
                  <Edit2 className="mr-1.5 h-4 w-4" />
                  Edit Draft
                </Button>
                <Button
                  onClick={() => actionMutation.mutate("publish")}
                  disabled={actionMutation.isPending}
                >
                  Publish RFP
                </Button>
              </>
            ) : null}
            {rfp.status === "active" ? (
              <>
                <Link
                  href={`/pm/rfps/${rfp.id}/bids`}
                  className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  <BarChart3 className="mr-1.5 h-4 w-4" />
                  Compare Bids ({rfp.bids_count})
                </Link>
                <Button
                  variant="outline"
                  onClick={() => setConfirmAction("close")}
                  disabled={actionMutation.isPending}
                >
                  Close Bidding
                </Button>
                <Button
                  variant="outline"
                  className="text-destructive hover:text-destructive"
                  onClick={() => setConfirmAction("cancel")}
                  disabled={actionMutation.isPending}
                >
                  Cancel RFP
                </Button>
              </>
            ) : null}
            {rfp.status === "closed" ? (
              <Link
                href={`/pm/rfps/${rfp.id}/bids`}
                className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                View Bid Matrix
              </Link>
            ) : null}
          </div>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <MetricTile label="Notified Vendors" value={rfp.notified_count} />
        <MetricTile label="Bids Received" value={rfp.bids_count} />
        <MetricTile label="Declines" value={rfp.declines_count} />
        <MetricTile label="Due Date" value={formatDate(rfp.due_date)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-border bg-card shadow-sm rounded-md">
            <CardHeader>
              <CardTitle className="text-base text-primary">Scope of Work</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-zinc-700">
              <div
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: rfp.description_html }}
              />
              {rfp.notes ? (
                <div className="rounded-md bg-zinc-50 border border-border p-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Additional Notes
                  </p>
                  <p className="mt-1">{rfp.notes}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-sm rounded-md">
            <CardHeader>
              <CardTitle className="text-base text-primary">
                Document Attachments ({rfp.attachments.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {rfp.attachments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No documents attached to this RFP.</p>
              ) : (
                <ul className="divide-y divide-border rounded-md border border-border">
                  {rfp.attachments.map((att) => (
                    <li key={att.id} className="flex items-center justify-between px-3 py-2 text-sm">
                      <span className="flex items-center gap-2 font-medium">
                        <FileText className="h-4 w-4 text-primary" />
                        {att.filename}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-muted-foreground">
                        {(att.size_bytes / 1024).toFixed(0)} KB
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="border-border bg-card shadow-sm rounded-md h-fit">
          <CardHeader>
            <CardTitle className="text-base text-primary">RFP Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Budget</p>
              <p className="font-mono tabular-nums font-medium">
                {rfp.open_budget
                  ? "Open Budget"
                  : `${formatCurrency(rfp.budget_min)} – ${formatCurrency(rfp.budget_max)}`}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Union Preference</p>
              <p className="font-medium capitalize">
                {rfp.union_pref === "non_union" ? "Non-union" : rfp.union_pref === "union_only" ? "Union" : "No preference"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Site Visit</p>
              <p className="font-medium">
                {rfp.site_visit_required ? formatDateTime(rfp.site_visit_at) : "Not required"}
              </p>
            </div>
            {rfp.contact_user ? (
              <div>
                <p className="text-xs text-muted-foreground">Contact for Questions</p>
                <p className="font-medium">
                  {rfp.contact_user.first_name} {rfp.contact_user.last_name}
                </p>
                <p className="text-xs text-muted-foreground">{rfp.contact_user.email}</p>
              </div>
            ) : null}
            <div className="pt-3 border-t border-border">
              <p className="text-xs text-muted-foreground mb-1.5">Export Due Date</p>
              <CalendarExport
                title={rfp.title}
                dueDateIso={rfp.due_date}
                location={rfp.property?.address}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <RfpFormDrawer open={editOpen} onOpenChange={setEditOpen} existingRfp={rfp} />

      <ConfirmDialog
        open={confirmAction !== null}
        onOpenChange={(open) => !open && setConfirmAction(null)}
        title={confirmAction === "cancel" ? "Cancel this RFP?" : "Close bidding early?"}
        description={
          confirmAction === "cancel"
            ? "All notified vendors will receive a cancellation email. This cannot be undone."
            : "Vendors will no longer be able to submit new bids for this RFP."
        }
        confirmLabel={confirmAction === "cancel" ? "Cancel RFP & Notify Vendors" : "Close Bidding"}
        destructive={confirmAction === "cancel"}
        loading={actionMutation.isPending}
        onConfirm={() => confirmAction && actionMutation.mutate(confirmAction)}
      />
    </div>
  );
}
