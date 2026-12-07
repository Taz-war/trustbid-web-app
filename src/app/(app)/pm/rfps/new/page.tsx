"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { useSession } from "@/lib/auth/use-session";
import type { Property, ServiceCategory } from "@/lib/api/schemas/entities";
import type { RfpDetail } from "@/lib/api/schemas/dto";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export default function NewRfpPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const { data: session } = useSession();

  const { data: properties = [] } = useQuery({
    queryKey: ["pm", "properties"],
    queryFn: () => apiClient.get<Property[]>("/api/v1/pm/properties"),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiClient.get<ServiceCategory[]>("/api/v1/categories"),
  });

  const [propertyId, setPropertyId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [openBudget, setOpenBudget] = useState(false);
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [unionPref, setUnionPref] = useState<"union" | "non" | "none">("none");
  const [siteVisitRequired, setSiteVisitRequired] = useState(false);
  const [siteVisitAt, setSiteVisitAt] = useState("");
  const [notes, setNotes] = useState("");

  const createMutation = useMutation({
    mutationFn: async (publish: boolean) => {
      const created = await apiClient.post<RfpDetail>("/api/v1/pm/rfps", {
        property_id: propertyId || properties[0]?.id,
        category_id: categoryId || categories[0]?.id,
        title,
        description_html: `<p>${description.replace(/\n/g, "</p><p>")}</p>`,
        notes: notes || undefined,
        due_date: new Date(dueDate).toISOString(),
        open_budget: openBudget,
        budget_min: openBudget || !budgetMin ? null : Number(budgetMin),
        budget_max: openBudget || !budgetMax ? null : Number(budgetMax),
        union_pref: unionPref,
        site_visit_required: siteVisitRequired,
        site_visit_at: siteVisitRequired && siteVisitAt ? new Date(siteVisitAt).toISOString() : null,
        contact_user_id: session?.user.id,
      });
      if (publish) {
        return apiClient.post<RfpDetail>(`/api/v1/pm/rfps/${created.id}/publish`);
      }
      return created;
    },
    onSuccess: (rfp) => {
      qc.invalidateQueries({ queryKey: ["pm", "rfps"] });
      router.push(`/pm/rfps/${rfp.id}`);
    },
  });

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Create New RFP"
        description="Save as a draft or publish immediately to notify matching vendors."
      />

      <Card className="border-zinc-200 bg-white shadow-sm rounded-md">
        <CardContent className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="property">Property *</Label>
              <select
                id="property"
                value={propertyId || properties[0]?.id || ""}
                onChange={(e) => setPropertyId(e.target.value)}
                className="flex h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="category">Service Category *</Label>
              <select
                id="category"
                value={categoryId || categories[0]?.id || ""}
                onChange={(e) => setCategoryId(e.target.value)}
                className="flex h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="title">Project Title * (max 120 chars)</Label>
            <Input
              id="title"
              maxLength={120}
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Chiller Plant Controls Upgrade & RTU Commissioning"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="scope">Project Description / Scope *</Label>
            <Textarea
              id="scope"
              rows={5}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the scope of work, deliverables, and site conditions..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="dueDate">Bid Due Date *</Label>
              <Input
                id="dueDate"
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Union Preference</Label>
              <div className="flex items-center gap-4 pt-2 text-sm">
                {(["union", "non", "none"] as const).map((opt) => (
                  <label key={opt} className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="unionPref"
                      checked={unionPref === opt}
                      onChange={() => setUnionPref(opt)}
                    />
                    <span>{opt === "union" ? "Union" : opt === "non" ? "Non-union" : "No preference"}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-zinc-200 pt-4">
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
                  value={budgetMin}
                  onChange={(e) => setBudgetMin(e.target.value)}
                />
                <Input
                  type="number"
                  placeholder="Max ($)"
                  value={budgetMax}
                  onChange={(e) => setBudgetMax(e.target.value)}
                />
              </div>
            ) : null}
          </div>

          <div className="space-y-2 border-t border-zinc-200 pt-4">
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

          <div className="space-y-1.5">
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <Textarea
              id="notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-zinc-200 pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={!title || !description || !dueDate || createMutation.isPending}
              onClick={() => createMutation.mutate(false)}
            >
              Save as Draft
            </Button>
            <Button
              type="button"
              className="bg-[#0E3A5D] text-white hover:bg-[#0E3A5D]/90"
              disabled={!title || !description || !dueDate || createMutation.isPending}
              onClick={() => createMutation.mutate(true)}
            >
              {createMutation.isPending ? "Publishing..." : "Publish RFP"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
