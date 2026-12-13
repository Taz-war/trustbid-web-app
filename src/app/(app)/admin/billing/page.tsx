"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CreditCard, Download } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import type { BillingOverview } from "@/lib/api/schemas/dto";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricTile } from "@/components/shared/MetricTile";
import { StatusChip } from "@/components/shared/StatusChip";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/format";

export default function AdminBillingPage() {
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelNotice, setCancelNotice] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "billing"],
    queryFn: () => apiClient.get<BillingOverview>("/api/v1/admin/billing"),
  });

  if (isLoading || !data) {
    return <div className="p-8 text-sm text-muted-foreground">Loading billing details...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Paywall & Billing"
        description="Manage your chapter's Stripe subscription, payment method, and monthly invoices."
        actions={<StatusChip status={data.status} />}
      />

      {cancelNotice ? (
        <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Cancellation requested. Chapter access will remain active through the end of the current billing period.
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricTile
          label="Monthly Subscription"
          value={formatCurrency(data.monthly_amount_cents / 100)}
          subLabel="Auto-renews monthly"
        />
        <MetricTile
          label="Payment Method"
          value={data.card_last4 ? `${data.card_brand} ···· ${data.card_last4}` : "None"}
          subLabel="Secured by Stripe Elements"
        />
        <MetricTile
          label="Next Billing Date"
          value={formatDate(data.subscription?.current_period_end)}
        />
      </div>

      <Card className="border-border bg-card shadow-sm rounded-md">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base text-primary">Payment & Plan Controls</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline">
              <CreditCard className="mr-1.5 h-4 w-4" />
              Update Card (Stripe Elements)
            </Button>
            <Button
              variant="outline"
              className="text-destructive hover:text-destructive"
              onClick={() => setCancelOpen(true)}
            >
              Cancel Subscription
            </Button>
          </div>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground">
          Card details are tokenized directly with Stripe Elements and never touch TrustedBid servers.
        </CardContent>
      </Card>

      <Card className="border-border bg-card shadow-sm rounded-md">
        <CardHeader>
          <CardTitle className="text-base text-primary">Billing History</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-zinc-50/70">
                <TableHead className="text-xs uppercase">Date</TableHead>
                <TableHead className="text-xs uppercase text-right">Amount</TableHead>
                <TableHead className="text-xs uppercase">Status</TableHead>
                <TableHead className="text-xs uppercase text-right">Receipt</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data.invoices ?? []).map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell className="font-mono tabular-nums text-sm">{formatDate(inv.date)}</TableCell>
                  <TableCell className="font-mono tabular-nums text-sm text-right">
                    {formatCurrency(inv.amount_cents / 100)}
                  </TableCell>
                  <TableCell>
                    <StatusChip status={inv.status === "paid" ? "active" : "past_due"} label={inv.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <a
                      href={inv.pdf_url ?? "#"}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      <Download className="h-3.5 w-3.5" />
                      PDF
                    </a>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel chapter subscription?"
        description="Your chapter will retain access until the end of the current paid period."
        confirmLabel="Confirm Cancellation"
        destructive
        onConfirm={() => {
          setCancelOpen(false);
          setCancelNotice(true);
        }}
      />
    </div>
  );
}
