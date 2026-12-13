"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, FileText } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import { DECLINE_REASON_LABELS, type DeclineReason } from "@/lib/api/schemas/common";
import type { Attachment } from "@/lib/api/schemas/entities";
import type { RfpDetail } from "@/lib/api/schemas/dto";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusChip } from "@/components/shared/StatusChip";
import { CalendarExport } from "@/components/shared/CalendarExport";
import { RichTextEditor } from "@/components/shared/RichTextEditor";
import { FileUpload } from "@/components/shared/FileUpload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";

export default function VendorOpportunityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();

  const { data: rfp, isLoading } = useQuery({
    queryKey: ["vendor", "opportunities", id],
    queryFn: () => apiClient.get<RfpDetail>(`/api/v1/vendor/opportunities/${id}`),
  });

  const [totalAmount, setTotalAmount] = useState("");
  const [scopeHtml, setScopeHtml] = useState("");
  const [inclusions, setInclusions] = useState("");
  const [exclusions, setExclusions] = useState("");
  const [timeline, setTimeline] = useState("");
  const [warranty, setWarranty] = useState("");
  const [notes, setNotes] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [tempBidId] = useState(() => crypto.randomUUID());

  const [declineOpen, setDeclineOpen] = useState(false);
  const [declineReason, setDeclineReason] = useState<DeclineReason>("capacity_timing");
  const [declineExplanation, setDeclineExplanation] = useState("");

  const bidMutation = useMutation({
    mutationFn: () =>
      apiClient.post(`/api/v1/vendor/opportunities/${id}/bid`, {
        total_amount: Number(totalAmount),
        scope_html: scopeHtml || "<p></p>",
        inclusions: inclusions || undefined,
        exclusions: exclusions || undefined,
        timeline: timeline || undefined,
        warranty: warranty || undefined,
        notes: notes || undefined,
        attachment_ids: attachments.map((a) => a.id),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vendor", "opportunities", id] });
      qc.invalidateQueries({ queryKey: ["vendor", "bids"] });
    },
  });

  const declineMutation = useMutation({
    mutationFn: () =>
      apiClient.post(`/api/v1/vendor/opportunities/${id}/decline`, {
        reason: declineReason,
        explanation: declineReason === "other" ? declineExplanation : undefined,
      }),
    onSuccess: () => {
      setDeclineOpen(false);
      qc.invalidateQueries({ queryKey: ["vendor", "opportunities", id] });
    },
  });

  if (isLoading || !rfp) {
    return <div className="p-8 text-sm text-muted-foreground">Loading opportunity...</div>;
  }

  const isLocked = rfp.status === "closed" || rfp.status === "cancelled";
  const canSubmit = Boolean(
    totalAmount && Number(totalAmount) > 0 && scopeHtml.replace(/<[^>]*>/g, "").trim()
  );

  return (
    <div className="space-y-6">
      <Link
        href="/vendor/opportunities"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Opportunities
      </Link>

      <PageHeader
        title={rfp.title}
        description={`${rfp.property_name} · ${rfp.category_name} · Due ${formatDate(rfp.due_date)}`}
        actions={<StatusChip status={rfp.status} />}
      />

      <Card className="border-border bg-card shadow-sm rounded-md">
        <CardHeader>
          <CardTitle className="text-base text-primary">RFP Scope & Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-zinc-700">
          <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: rfp.description_html }} />
          {rfp.notes ? (
            <div className="rounded-md bg-zinc-50 border border-border p-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Additional Notes
              </p>
              <p className="mt-1">{rfp.notes}</p>
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-3 border-t border-border">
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
              <p className="font-medium capitalize">{rfp.union_pref === "non_union" ? "Non-union" : rfp.union_pref === "union_only" ? "Union" : "No preference"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Site Visit</p>
              <p className="font-medium">
                {rfp.site_visit_required ? formatDateTime(rfp.site_visit_at) : "Not required"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">PM Contact</p>
              <p className="font-medium">
                {rfp.contact_user.first_name} {rfp.contact_user.last_name}
              </p>
              <p className="text-xs text-muted-foreground">{rfp.contact_user.email}</p>
            </div>
          </div>

          {rfp.attachments.length > 0 ? (
            <div className="pt-3 border-t border-border">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                RFP Documents
              </p>
              <ul className="space-y-1">
                {rfp.attachments.map((att) => (
                  <li key={att.id} className="flex items-center gap-2 text-xs text-primary font-medium">
                    <FileText className="h-3.5 w-3.5" />
                    {att.filename}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="pt-3 border-t border-border">
            <CalendarExport title={rfp.title} dueDateIso={rfp.due_date} location={rfp.property?.address} />
          </div>
        </CardContent>
      </Card>

      {rfp.my_bid ? (
        <Card className="border-emerald-200 bg-emerald-50/50 rounded-md">
          <CardContent className="p-6 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-emerald-900">
                Bid Submitted:{" "}
                <span className="font-mono tabular-nums">{formatCurrency(rfp.my_bid.total_amount)}</span>
              </p>
              <StatusChip status={rfp.my_bid.status} />
            </div>
            <p className="text-xs text-emerald-800">
              Submitted on {formatDateTime(rfp.my_bid.submitted_at)}. Your bid is private between your firm and the Property Manager.
            </p>
          </CardContent>
        </Card>
      ) : rfp.my_decline ? (
        <Card className="border-border bg-zinc-50 rounded-md">
          <CardContent className="p-6">
            <p className="text-sm font-semibold text-foreground">
              Declined: {DECLINE_REASON_LABELS[rfp.my_decline.reason]}
            </p>
            {rfp.my_decline.explanation ? (
              <p className="mt-1 text-xs text-muted-foreground">{rfp.my_decline.explanation}</p>
            ) : null}
          </CardContent>
        </Card>
      ) : isLocked ? (
        <Card className="border-border bg-zinc-50 rounded-md">
          <CardContent className="p-6 text-sm text-muted-foreground">
            This RFP is <strong>{rfp.status}</strong> and is no longer accepting bid submissions.
          </CardContent>
        </Card>
      ) : (
        <Card className="border-border bg-card shadow-sm rounded-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base text-primary">Bid Submission Studio</CardTitle>
            <Button variant="outline" size="sm" onClick={() => setDeclineOpen(true)}>
              Decline to Bid
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="totalAmount">Total Bid Amount ($) *</Label>
                <Input
                  id="totalAmount"
                  type="number"
                  step="0.01"
                  required
                  className="font-mono tabular-nums"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  placeholder="96450.00"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="timeline">Estimated Timeline</Label>
                <Input
                  id="timeline"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  placeholder="e.g. 3–4 weeks from award"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Scope of Work *</Label>
              <RichTextEditor value={scopeHtml} onChange={setScopeHtml} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="inclusions">Inclusions</Label>
                <Textarea id="inclusions" rows={2} value={inclusions} onChange={(e) => setInclusions(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="exclusions">Exclusions</Label>
                <Textarea id="exclusions" rows={2} value={exclusions} onChange={(e) => setExclusions(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="warranty">Warranty / Guarantee</Label>
                <Input id="warranty" value={warranty} onChange={(e) => setWarranty(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="notes">Additional Notes</Label>
                <Input id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-border">
              <Label>Supporting Documents (Optional)</Label>
              <FileUpload
                ownerType="bid"
                ownerId={tempBidId}
                value={attachments}
                onChange={setAttachments}
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button disabled={!canSubmit || bidMutation.isPending} onClick={() => bidMutation.mutate()}>
                {bidMutation.isPending ? "Submitting..." : "Submit Bid"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={declineOpen} onOpenChange={setDeclineOpen}>
        <DialogContent className="bg-card border-border rounded-md sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-primary">Decline to Bid</DialogTitle>
            <DialogDescription>
              Let the Property Manager know why your firm is passing on this opportunity.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            {(Object.keys(DECLINE_REASON_LABELS) as DeclineReason[]).map((key) => (
              <label key={key} className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="radio"
                  name="declineReason"
                  checked={declineReason === key}
                  onChange={() => setDeclineReason(key)}
                />
                <span>{DECLINE_REASON_LABELS[key]}</span>
              </label>
            ))}
            {declineReason === "other" ? (
              <Textarea
                placeholder="Please explain..."
                value={declineExplanation}
                onChange={(e) => setDeclineExplanation(e.target.value)}
              />
            ) : null}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeclineOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={
                (declineReason === "other" && !declineExplanation.trim()) || declineMutation.isPending
              }
              onClick={() => declineMutation.mutate()}
            >
              Confirm Decline
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
