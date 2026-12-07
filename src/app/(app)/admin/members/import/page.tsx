"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Upload } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricTile } from "@/components/shared/MetricTile";
import { StatusChip } from "@/components/shared/StatusChip";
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

interface ParsedRow {
  rowNumber: number;
  companyName: string;
  email: string;
  role: string;
  status: "ready" | "error";
  detail: string;
}

export default function AdminCsvImportPage() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [imported, setImported] = useState(false);

  const handleFile = async (file: File) => {
    setFileName(file.name);
    setImported(false);
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length <= 1) {
      setRows([]);
      return;
    }

    const seenEmails = new Set<string>();
    const parsed: ParsedRow[] = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
      const [companyName = "", , , email = "", , role = ""] = cols;
      const lowerEmail = email.toLowerCase();

      if (!companyName) {
        parsed.push({
          rowNumber: i + 1,
          companyName: "—",
          email,
          role,
          status: "error",
          detail: `Row ${i + 1}: missing company name`,
        });
      } else if (!email || !email.includes("@")) {
        parsed.push({
          rowNumber: i + 1,
          companyName,
          email: email || "—",
          role,
          status: "error",
          detail: `Row ${i + 1}: missing or invalid email`,
        });
      } else if (seenEmails.has(lowerEmail)) {
        parsed.push({
          rowNumber: i + 1,
          companyName,
          email,
          role,
          status: "error",
          detail: `Row ${i + 1}: duplicate email in CSV`,
        });
      } else {
        seenEmails.add(lowerEmail);
        parsed.push({
          rowNumber: i + 1,
          companyName,
          email,
          role: role || "Vendor",
          status: "ready",
          detail: "Validated & ready to import",
        });
      }
    }
    setRows(parsed);
  };

  const readyCount = rows.filter((r) => r.status === "ready").length;
  const errorCount = rows.filter((r) => r.status === "error").length;

  return (
    <div className="space-y-6 max-w-5xl">
      <Link
        href="/admin/members"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Member Access
      </Link>

      <PageHeader
        title="Bulk CSV Roster Import"
        description="Upload a chapter membership CSV to validate, deduplicate by email, and import members."
      />

      <Card className="border-border bg-card shadow-sm rounded-md">
        <CardHeader>
          <CardTitle className="text-base text-primary">1. Upload Membership CSV</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex flex-col items-center justify-center rounded-md border border-dashed border-border bg-zinc-50/50 p-8 cursor-pointer hover:bg-zinc-50">
            <Upload className="h-6 w-6 text-muted-foreground mb-2" />
            <span className="text-sm font-medium text-foreground">
              {fileName ?? "Click to select a .csv file"}
            </span>
            <span className="text-xs text-muted-foreground mt-1">
              Columns: company_name, first_name, last_name, email, phone, role (PM or Vendor)
            </span>
            <input
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
          </label>
        </CardContent>
      </Card>

      {rows.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricTile label="Total Rows" value={rows.length} />
            <MetricTile label="Ready to Import" value={readyCount} />
            <MetricTile label="Validation Errors" value={errorCount} />
          </div>

          <Card className="border-border bg-card shadow-sm rounded-md">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base text-primary">
                2. Pre-Import Validation Report
              </CardTitle>
              <Button disabled={readyCount === 0 || imported} onClick={() => setImported(true)}>
                {imported ? "Imported" : `Import ${readyCount} Valid Records`}
              </Button>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-zinc-50/70">
                    <TableHead className="text-xs uppercase">Row</TableHead>
                    <TableHead className="text-xs uppercase">Company</TableHead>
                    <TableHead className="text-xs uppercase">Email</TableHead>
                    <TableHead className="text-xs uppercase">Validation Detail</TableHead>
                    <TableHead className="text-xs uppercase">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.slice(0, 50).map((r) => (
                    <TableRow key={r.rowNumber}>
                      <TableCell className="font-mono tabular-nums text-xs">{r.rowNumber}</TableCell>
                      <TableCell className="font-medium text-sm">{r.companyName}</TableCell>
                      <TableCell className="text-sm text-zinc-600">{r.email}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{r.detail}</TableCell>
                      <TableCell>
                        <StatusChip
                          status={r.status === "ready" ? "active" : "cancelled"}
                          label={r.status === "ready" ? "Ready" : "Error"}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}
