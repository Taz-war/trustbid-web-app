"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import { LayoutGrid, List, Mail, MapPin, Phone, Search, Users, X } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import type { ServiceCategory } from "@/lib/api/schemas/entities";
import type { VendorDirectoryItem } from "@/lib/api/schemas/dto";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function PmFindVendorsPage() {
  const [search, setSearch] = useQueryState("q", { defaultValue: "" });
  const [categoryId, setCategoryId] = useQueryState("category", { defaultValue: "" });
  const [geography, setGeography] = useQueryState("geo", { defaultValue: "" });
  const [sort, setSort] = useQueryState("sort", { defaultValue: "name" });
  const [view, setView] = useState<"card" | "list">("card");
  const [selectedVendor, setSelectedVendor] = useState<VendorDirectoryItem | null>(null);

  const { data: vendors = [], isLoading } = useQuery({
    queryKey: ["pm", "vendors"],
    queryFn: () => apiClient.get<VendorDirectoryItem[]>("/api/v1/pm/vendors"),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiClient.get<ServiceCategory[]>("/api/v1/categories"),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const g = geography.trim().toLowerCase();

    const list = vendors.filter((v) => {
      if (
        q &&
        !v.name.toLowerCase().includes(q) &&
        !(v.description ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      if (categoryId && !v.categories.some((c) => c.id === categoryId)) {
        return false;
      }
      if (g && !(v.service_geography ?? "").toLowerCase().includes(g)) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === "recent") {
        return (b.last_active_at ?? "").localeCompare(a.last_active_at ?? "");
      }
      return a.name.localeCompare(b.name);
    });
  }, [vendors, search, categoryId, geography, sort]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Find Vendors"
        description="Search active BOMA associate member contractors by trade and service area."
        actions={
          <div className="flex items-center rounded-md border border-border bg-card p-0.5">
            <Button
              variant={view === "card" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setView("card")}
              aria-label="Card view"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={view === "list" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setView("list")}
              aria-label="List view"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search company or keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 bg-card"
          />
        </div>

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="flex h-9 w-full rounded-md border border-border bg-card px-3 text-sm"
        >
          <option value="">All Service Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <Input
          placeholder="Filter by geography / zip..."
          value={geography}
          onChange={(e) => setGeography(e.target.value)}
          className="bg-card"
        />

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="flex h-9 w-full rounded-md border border-border bg-card px-3 text-sm"
        >
          <option value="name">Sort: Company Name A–Z</option>
          <option value="recent">Sort: Most Recently Active</option>
        </select>
      </div>

      {isLoading ? (
        <div className="p-8 text-center text-sm text-muted-foreground">Loading vendors...</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-8 w-8" />}
          title="No vendors match your filters"
          description="Try clearing your search or selecting a different service category."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                setCategoryId("");
                setGeography("");
              }}
            >
              Clear Filters
            </Button>
          }
        />
      ) : view === "card" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((v) => {
            const initials = v.name
              .split(" ")
              .slice(0, 2)
              .map((w) => w[0])
              .join("")
              .toUpperCase();
            return (
              <Card
                key={v.id}
                onClick={() => setSelectedVendor(v)}
                className="border-0 rounded-xl cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 py-0"
              >
                <CardContent className="p-5 space-y-3.5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F3D6E]/10 text-xs font-bold text-[#0F3D6E]">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-900 truncate">{v.name}</h3>
                      {v.primary_contact ? (
                        <p className="text-xs text-slate-500 mt-0.5">
                          {v.primary_contact.first_name} {v.primary_contact.last_name}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {v.categories.map((c) => (
                      <Badge
                        key={c.id}
                        className="text-[11px] font-medium bg-teal-50 text-teal-700 hover:bg-teal-50 border-0 rounded-md"
                      >
                        {c.name}
                      </Badge>
                    ))}
                  </div>
                  {v.service_geography ? (
                    <p className="flex items-center gap-1.5 text-xs text-slate-500 pt-1 border-t border-slate-100">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{v.service_geography}</span>
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="divide-y divide-border rounded-md border border-border bg-card shadow-sm">
          {filtered.map((v) => (
            <div
              key={v.id}
              onClick={() => setSelectedVendor(v)}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 cursor-pointer hover:bg-zinc-50/60"
            >
              <div>
                <p className="font-semibold text-primary">{v.name}</p>
                <p className="text-xs text-muted-foreground">
                  {v.categories.map((c) => c.name).join(" · ")}
                </p>
              </div>
              <div className="text-xs text-zinc-600 sm:text-right">
                <p>{v.service_geography ?? "—"}</p>
                {v.primary_contact ? (
                  <p className="text-muted-foreground">
                    {v.primary_contact.first_name} {v.primary_contact.last_name}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedVendor ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/30" onClick={() => setSelectedVendor(null)} />
          <div className="relative z-10 flex h-full w-full max-w-lg flex-col bg-card border-l border-border shadow-xl">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-primary">{selectedVendor.name}</h2>
                <p className="text-xs text-muted-foreground">BOMA Associate Member Profile</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVendor(null)}
                className="rounded-md p-1.5 text-muted-foreground hover:bg-muted"
                aria-label="Close profile"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-5 overflow-y-auto text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Company Description
                </p>
                <p className="mt-1 text-zinc-700">
                  {selectedVendor.description ?? "No description provided."}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Service Categories
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedVendor.categories.map((c) => (
                    <Badge key={c.id} variant="secondary">
                      {c.name}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Service Area
                </p>
                <p className="mt-1 text-zinc-700">{selectedVendor.service_geography ?? "—"}</p>
              </div>
              {selectedVendor.primary_contact ? (
                <div className="rounded-md border border-border bg-zinc-50 p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Primary Contact
                  </p>
                  <p className="font-medium text-foreground">
                    {selectedVendor.primary_contact.first_name}{" "}
                    {selectedVendor.primary_contact.last_name}
                  </p>
                  <p className="flex items-center gap-2 text-xs text-primary">
                    <Mail className="h-3.5 w-3.5" />
                    <a href={`mailto:${selectedVendor.primary_contact.email}`} className="hover:underline">
                      {selectedVendor.primary_contact.email}
                    </a>
                  </p>
                  {selectedVendor.primary_contact.phone ? (
                    <p className="flex items-center gap-2 text-xs text-zinc-600 font-mono tabular-nums">
                      <Phone className="h-3.5 w-3.5" />
                      {selectedVendor.primary_contact.phone}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
