"use client";

import { useState, useMemo, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Users, X } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import { useSession } from "@/lib/auth/use-session";
import type { Attachment, Property, ServiceCategory } from "@/lib/api/schemas/entities";
import type { RfpDetail, VendorDirectoryItem } from "@/lib/api/schemas/dto";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { RichTextEditor } from "@/components/shared/RichTextEditor";
import { FileUpload } from "@/components/shared/FileUpload";

interface RfpFormDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingRfp?: RfpDetail | null;
  onSaved?: (rfp: RfpDetail) => void;
}

export function RfpFormDrawer({ open, onOpenChange, existingRfp, onSaved }: RfpFormDrawerProps) {
  const qc = useQueryClient();
  const { data: session } = useSession();

  const { data: properties = [] } = useQuery({
    queryKey: ["pm", "properties"],
    queryFn: () => apiClient.get<Property[]>("/api/v1/pm/properties"),
    enabled: open,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiClient.get<ServiceCategory[]>("/api/v1/categories"),
    enabled: open,
  });

  const { data: vendors = [] } = useQuery({
    queryKey: ["pm", "vendors"],
    queryFn: () => apiClient.get<VendorDirectoryItem[]>("/api/v1/pm/vendors"),
    enabled: open,
  });

  const [propertyId, setPropertyId] = useState(existingRfp?.property_id ?? "");
  const [categoryId, setCategoryId] = useState(existingRfp?.category_id ?? "");
  const [title, setTitle] = useState(existingRfp?.title ?? "");
  const [descriptionHtml, setDescriptionHtml] = useState(existingRfp?.description_html ?? "");
  const [dueDate, setDueDate] = useState(
    existingRfp?.due_date ? existingRfp.due_date.slice(0, 10) : ""
  );
  const [openBudget, setOpenBudget] = useState(existingRfp?.open_budget ?? false);
  const [budgetMin, setBudgetMin] = useState(existingRfp?.budget_min?.toString() ?? "");
  const [budgetMax, setBudgetMax] = useState(existingRfp?.budget_max?.toString() ?? "");
  const [unionPref, setUnionPref] = useState<"union_only" | "non_union" | "no_preference">(
    (existingRfp?.union_pref as "union_only" | "non_union" | "no_preference") ?? "no_preference"
  );
  const [siteVisitRequired, setSiteVisitRequired] = useState(
    existingRfp?.site_visit_required ?? false
  );
  const [siteVisitAt, setSiteVisitAt] = useState(
    existingRfp?.site_visit_at ? existingRfp.site_visit_at.slice(0, 16) : ""
  );
  const [notes, setNotes] = useState(existingRfp?.notes ?? "");
  const [attachments, setAttachments] = useState<Attachment[]>(existingRfp?.attachments ?? []);
  const [tempOwnerId] = useState(() => existingRfp?.id ?? crypto.randomUUID());

  useEffect(() => {
    if (!open) return;
    const rfp = existingRfp as (RfpDetail & Record<string, unknown>) | null | undefined;
    const rawDueDate = (rfp?.due_date ?? rfp?.dueDate) as string | undefined;
    const rawSiteVisitAt = (rfp?.site_visit_at ?? rfp?.siteVisitAt) as string | undefined;
    setPropertyId((rfp?.property_id ?? rfp?.propertyId ?? "") as string);
    setCategoryId((rfp?.category_id ?? rfp?.categoryId ?? "") as string);
    setTitle((rfp?.title ?? "") as string);
    setDescriptionHtml((rfp?.description_html ?? rfp?.descriptionHtml ?? "") as string);
    setDueDate(rawDueDate ? rawDueDate.slice(0, 10) : "");
    setOpenBudget(Boolean(rfp?.open_budget ?? rfp?.openBudget ?? false));
    setBudgetMin((rfp?.budget_min ?? rfp?.budgetMin)?.toString() ?? "");
    setBudgetMax((rfp?.budget_max ?? rfp?.budgetMax)?.toString() ?? "");
    setUnionPref(
      ((rfp?.union_pref ?? rfp?.unionPref) as "union_only" | "non_union" | "no_preference") ??
        "no_preference"
    );
    setSiteVisitRequired(Boolean(rfp?.site_visit_required ?? rfp?.siteVisitRequired ?? false));
    setSiteVisitAt(rawSiteVisitAt ? rawSiteVisitAt.slice(0, 16) : "");
    setNotes((rfp?.notes ?? "") as string);
    setAttachments(rfp?.attachments ?? []);
  }, [open, existingRfp]);

  const selectedCategoryId = categoryId || categories[0]?.id || "";
  const matchingVendorsCount = useMemo(() => {
    if (!selectedCategoryId) return 0;
    return vendors.filter((v) => {
      const cats = (v as { categories?: { id: string }[] }).categories;
      const catIds = (v as { category_ids?: string[] }).category_ids;
      return (
        cats?.some((c) => c.id === selectedCategoryId) ||
        catIds?.includes(selectedCategoryId) ||
        false
      );
    }).length;
  }, [vendors, selectedCategoryId]);

  const saveMutation = useMutation({
    mutationFn: async (publish: boolean) => {
      const payload = {
        property_id: propertyId || properties[0]?.id,
        category_id: selectedCategoryId,
        title,
        description_html: descriptionHtml || "<p></p>",
        notes: notes || undefined,
        due_date: new Date(dueDate).toISOString(),
        open_budget: openBudget,
        budget_min: openBudget || !budgetMin ? null : Number(budgetMin),
        budget_max: openBudget || !budgetMax ? null : Number(budgetMax),
        union_pref: unionPref,
        site_visit_required: siteVisitRequired,
        site_visit_at:
          siteVisitRequired && siteVisitAt ? new Date(siteVisitAt).toISOString() : null,
        contact_user_id: session?.user.id,
        attachment_ids: attachments.map((a) => a.id),
      };

      const saved = existingRfp
        ? await apiClient.patch<RfpDetail>(`/api/v1/pm/rfps/${existingRfp.id}`, payload)
        : await apiClient.post<RfpDetail>("/api/v1/pm/rfps", payload);

      if (publish && saved.status === "draft") {
        const published = await apiClient.post<Partial<RfpDetail>>(
          `/api/v1/pm/rfps/${saved.id}/publish`
        );
        return { ...saved, ...published };
      }
      return saved;
    },
    onSuccess: (rfp) => {
      qc.invalidateQueries({ queryKey: ["pm", "rfps"] });
      qc.invalidateQueries({ queryKey: ["pm", "rfps", rfp.id] });
      onOpenChange(false);
      onSaved?.(rfp);
    },
  });

  if (!open) return null;

  const isValid = Boolean(title.trim() && descriptionHtml.replace(/<[^>]*>/g, "").trim() && dueDate);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/30" onClick={() => onOpenChange(false)} />
      <div className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-card border-l border-border shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-primary">
              {existingRfp ? "Edit Draft RFP" : "Create New RFP"}
            </h2>
            <p className="text-xs text-muted-foreground">
              Save as draft or publish to notify matching chapter vendors.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted"
            aria-label="Close drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="drawer-property">Property *</Label>
              <select
                id="drawer-property"
                value={propertyId || properties[0]?.id || ""}
                onChange={(e) => setPropertyId(e.target.value)}
                className="flex h-9 w-full rounded-md border border-border bg-card px-3 text-sm"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="drawer-category">Service Category *</Label>
              <select
                id="drawer-category"
                value={selectedCategoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="flex h-9 w-full rounded-md border border-border bg-card px-3 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-md border border-border bg-zinc-50 px-3 py-2 text-xs text-zinc-700">
            <Users className="h-4 w-4 text-primary shrink-0" />
            <span>
              Vendor targeting preview:{" "}
              <strong className="font-mono tabular-nums text-primary">
                {matchingVendorsCount}
              </strong>{" "}
              active chapter {matchingVendorsCount === 1 ? "vendor matches" : "vendors match"} this category and will be emailed on publish.
            </span>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="drawer-title">Project Title * (max 120 chars)</Label>
            <Input
              id="drawer-title"
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Chiller Plant Controls Upgrade"
            />
          </div>

          <div className="space-y-1.5">
            <Label>Project Description / Scope *</Label>
            <RichTextEditor value={descriptionHtml} onChange={setDescriptionHtml} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="drawer-dueDate">Bid Due Date *</Label>
              <Input
                id="drawer-dueDate"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Union Preference</Label>
              <div className="flex items-center gap-4 pt-2 text-sm">
                {(["union_only", "non_union", "no_preference"] as const).map((opt) => (
                  <label key={opt} className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="drawer-unionPref"
                      checked={unionPref === opt}
                      onChange={() => setUnionPref(opt)}
                    />
                    <span>{opt === "union_only" ? "Union" : opt === "non_union" ? "Non-union" : "No preference"}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <Label>Estimated Budget Range</Label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={openBudget}
                  onChange={(e) => setOpenBudget(e.target.checked)}
                />
                <span>Open budget</span>
              </label>
            </div>
            {!openBudget ? (
              <div className="grid grid-cols-2 gap-4">
                <Input
                  type="number"
                  placeholder="Min ($)"
                  className="font-mono tabular-nums"
                  value={budgetMin}
                  onChange={(e) => setBudgetMin(e.target.value)}
                />
                <Input
                  type="number"
                  placeholder="Max ($)"
                  className="font-mono tabular-nums"
                  value={budgetMax}
                  onChange={(e) => setBudgetMax(e.target.value)}
                />
              </div>
            ) : null}
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={siteVisitRequired}
                onChange={(e) => setSiteVisitRequired(e.target.checked)}
              />
              <span>Site visit required</span>
            </label>
            {siteVisitRequired ? (
              <Input
                type="datetime-local"
                value={siteVisitAt}
                onChange={(e) => setSiteVisitAt(e.target.value)}
              />
            ) : null}
          </div>

          <div className="space-y-1.5 border-t border-border pt-4">
            <Label>Document Attachments</Label>
            <FileUpload
              ownerType="rfp"
              ownerId={tempOwnerId}
              value={attachments}
              onChange={setAttachments}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="drawer-notes">Additional Notes (Optional)</Label>
            <Textarea
              id="drawer-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border bg-zinc-50/70 px-6 py-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="outline"
            disabled={!isValid || saveMutation.isPending}
            onClick={() => saveMutation.mutate(false)}
          >
            Save as Draft
          </Button>
          <Button
            disabled={!isValid || saveMutation.isPending}
            onClick={() => saveMutation.mutate(true)}
          >
            {saveMutation.isPending ? "Saving..." : "Publish RFP"}
          </Button>
        </div>
      </div>
    </div>
  );
}
