"use client";

import type { ReactNode } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "./EmptyState";

export interface DataColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: DataColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: ReactNode;
  emptyAction?: ReactNode;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  isLoading = false,
  emptyTitle = "No records found",
  emptyDescription = "There are no items matching your current view.",
  emptyIcon,
  emptyAction,
}: DataTableProps<T>) {
  if (isLoading) {
    return (
      <div className="rounded-xl bg-white p-6 space-y-3 ring-1 ring-slate-950/[0.04] shadow-[0_2px_10px_-3px_rgba(15,23,42,0.06)]">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="rounded-xl bg-white ring-1 ring-slate-950/[0.05] shadow-[0_2px_10px_-3px_rgba(15,23,42,0.06)] overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50/80 hover:bg-slate-50/80 border-b border-slate-100">
            {columns.map((col) => (
              <TableHead
                key={col.key}
                className={`h-11 px-4 text-[11px] font-semibold uppercase tracking-[0.07em] text-slate-500 ${
                  col.align === "right" ? "text-right" : ""
                }`}
              >
                {col.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row) => (
            <TableRow
              key={rowKey(row)}
              className="border-b border-slate-100 last:border-0 hover:bg-slate-50/90 transition-colors duration-150"
            >
              {columns.map((col) => (
                <TableCell
                  key={col.key}
                  className={`px-4 py-3.5 text-sm ${col.align === "right" ? "text-right" : ""}`}
                >
                  {col.render(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
