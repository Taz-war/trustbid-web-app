"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Award, CheckCircle2, FileText } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import { DECLINE_REASON_LABELS } from "@/lib/api/schemas/common";
import type { BidComparisonItem, BidComparisonResponse } from "@/lib/api/schemas/dto";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricTile } from "@/components/shared/MetricTile";
import { StatusChip } from "@/components/shared/StatusChip";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency, formatDate } from "@/lib/format";

export default function PmBidComparisonPage() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();

  const [selectedBid, setSelectedBid] = useState<BidComparisonItem | null>(null);
  const [awardNote, setAwardNote] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["pm", "rfps", id, "bids"],
    queryFn: () => apiClient.get<BidComparisonResponse>(`/api/v1/pm/rfps/${id}/bids`),
  });

  const awardMutation = useMutation({
    mutationFn: (bidId: string) =>
      apiClient.post(`/api/v1/pm/rfps/${id}/award`, { bid_id: bidId, note: awardNote || undefined }),
    onSuccess: () => {
      setSelectedBid(null);
      setAwardNote("");
      qc.invalidateQueries({ queryKey: ["pm", "rfps", id] });
      qc.invalidateQueries({ queryKey: ["pm", "rfps", id, "bids"] });
      qc.invalidateQueries({ queryKey: ["pm", "rfps"] });
    },
  });

  if (isLoading || !data) {
    return <div className="p-8 text-sm text-muted-foreground">Loading bid comparison matrix...</div>;
  }

  const { rfp, bids, declines, stats } = data;
  const isAwarded = Boolean(rfp.awarded_bid_id);

  return (
    <div className="space-y-6">
      <Link
        href={`/pm/rfps/${id}`}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to RFP Detail
      </Link>

      <PageHeader
        title={`Bid Comparison: ${rfp.title}`}
        description={`${rfp.property_name} · ${rfp.category_name} · Due ${formatDate(rfp.due_date)}`}
        actions={
          <div className="flex items-center gap-2">
            <StatusChip status={rfp.status} />
            {isAwarded ? <StatusChip status="awarded" label="Contract Awarded" /> : null}
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricTile label="Lowest Bid" value={formatCurrency(stats.low)} subLabel={`${bids.length} total bids`} />
        <MetricTile label="Highest Bid" value={formatCurrency(stats.high)} />
        <MetricTile label="Average Bid" value={formatCurrency(stats.average)} />
        <MetricTile label="Bid Spread" value={formatCurrency(stats.spread)} subLabel="High minus low" />
      </div>

      {bids.length === 0 ? (
        <EmptyState
          icon={<Award className="h-8 w-8" />}
          title="No bids submitted yet"
          description="Bids will appear here side-by-side as matching vendors respond."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {bids.map((bid) => {
            const isWinner = bid.status === "awarded";
            return (
              <Card
                key={bid.id}
                className={`rounded-xl bg-white flex flex-col py-0 transition-all duration-200 ${
                  isWinner
                    ? "ring-2 ring-teal-500 shadow-[0_8px_24px_-6px_rgba(13,148,136,0.2)]"
                    : "border-0 hover:shadow-md"
                }`}
              >
                <CardHeader className={`border-b border-slate-100 px-5 pt-5 pb-4 ${isWinner ? "bg-teal-50/40" : ""}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base text-primary">{bid.vendor_name}</CardTitle>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Submitted by {bid.submitted_by_name} · {formatDate(bid.submitted_at)}
                      </p>
                    </div>
                    <StatusChip status={bid.status} />
                  </div>
                  <p className="mt-3 text-2xl font-semibold font-mono tabular-nums text-primary">
                    {formatCurrency(bid.total_amount)}
                  </p>
                </CardHeader>

                <CardContent className="p-4 flex-1 space-y-4 text-sm">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Timeline</p>
                      <p className="font-medium">{bid.timeline ?? "—"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Warranty</p>
                      <p className="font-medium">{bid.warranty ?? "—"}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Scope of Work
                    </p>
                    <div
                      className="mt-1 prose prose-sm max-w-none text-zinc-700"
                      dangerouslySetInnerHTML={{ __html: bid.scope_html }}
                    />
                  </div>

                  {bid.inclusions ? (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Inclusions
                      </p>
                      <p className="mt-1 text-zinc-700">{bid.inclusions}</p>
                    </div>
                  ) : null}

                  {bid.exclusions ? (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Exclusions
                      </p>
                      <p className="mt-1 text-zinc-700">{bid.exclusions}</p>
                    </div>
                  ) : null}

                  {bid.attachments.length > 0 ? (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Attachments
                      </p>
                      <ul className="mt-1 space-y-1">
                        {bid.attachments.map((att) => (
                          <li key={att.id} className="flex items-center gap-1.5 text-xs text-primary">
                            <FileText className="h-3.5 w-3.5" />
                            {att.filename}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </CardContent>

                <div className="border-t border-border p-4 bg-zinc-50/50">
                  {isWinner ? (
                    <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-primary py-1">
                      <CheckCircle2 className="h-4 w-4" />
                      Winning Bid Recorded
                    </div>
                  ) : (
                    <Button
                      className="w-full"
                      disabled={isAwarded || rfp.status === "cancelled"}
                      onClick={() => setSelectedBid(bid)}
                    >
                      Select Winner & Award
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {declines.length > 0 ? (
        <Card className="border-border bg-card shadow-sm rounded-md">
          <CardHeader>
            <CardTitle className="text-base text-primary">
              Vendor Declines ({declines.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {declines.map((d) => (
              <div key={d.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm">
                <div>
                  <span className="font-medium text-foreground">{d.vendor_name}</span>
                  <span className="mx-2 text-zinc-300">·</span>
                  <span className="text-muted-foreground">{DECLINE_REASON_LABELS[d.reason]}</span>
                  {d.explanation ? (
                    <p className="text-xs text-muted-foreground mt-0.5">{d.explanation}</p>
                  ) : null}
                </div>
                <span className="text-xs font-mono tabular-nums text-muted-foreground">
                  {formatDate(d.declined_at)}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      <Dialog open={selectedBid !== null} onOpenChange={(open) => !open && setSelectedBid(null)}>
        <DialogContent className="bg-card border-border rounded-md sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-primary">Record Official Bid Award</DialogTitle>
            <DialogDescription>
              Confirming this award will close the RFP and notify all participating vendors.
            </DialogDescription>
          </DialogHeader>

          {selectedBid ? (
            <div className="space-y-4 py-2 text-sm">
              <div className="rounded-md border border-border bg-zinc-50 p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Selected Winning Contractor
                  </p>
                  <p className="font-semibold text-primary mt-0.5">{selectedBid.vendor_name}</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Winning Total
                  </p>
                  <p className="text-lg font-semibold font-mono tabular-nums text-primary mt-0.5">
                    {formatCurrency(selectedBid.total_amount)}
                  </p>
                </div>
              </div>

              <div className="space-y-2 rounded-md border border-border p-3 text-xs text-zinc-700">
                <p className="font-semibold uppercase tracking-wider text-muted-foreground">
                  Automated Actions on Confirm
                </p>
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Send award confirmation email to {selectedBid.vendor_name}
                </p>
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Notify unselected bidding vendors of outcome
                </p>
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Update RFP status to Closed / Awarded & lock submissions
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="award-note">Optional PM Award Note</Label>
                <Textarea
                  id="award-note"
                  rows={2}
                  value={awardNote}
                  onChange={(e) => setAwardNote(e.target.value)}
                  placeholder="Optional instructions for mobilization or contract execution..."
                />
              </div>
            </div>
          ) : null}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedBid(null)}>
              Cancel / Keep Bidding Open
            </Button>
            <Button
              disabled={!selectedBid || awardMutation.isPending}
              onClick={() => selectedBid && awardMutation.mutate(selectedBid.id)}
            >
              {awardMutation.isPending ? "Recording Award..." : "Confirm Award & Notify All Parties"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
