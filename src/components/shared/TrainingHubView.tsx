"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, FileText, GraduationCap, PlayCircle, Search } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import type { TrainingResource } from "@/lib/api/schemas/entities";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export function TrainingHubView() {
  const [search, setSearch] = useState("");

  const { data: resources = [], isLoading } = useQuery({
    queryKey: ["training"],
    queryFn: () => apiClient.get<TrainingResource[]>("/api/v1/training"),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return resources;
    return resources.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        (r.description ?? "").toLowerCase().includes(q)
    );
  }, [resources, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Training Hub"
        description="Guides, video walkthroughs, and best practices for your role."
      />

      <div className="relative w-full sm:w-72">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search training resources..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-8 bg-card"
        />
      </div>

      {isLoading ? (
        <div className="p-8 text-center text-sm text-muted-foreground">Loading resources...</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="h-8 w-8" />}
          title="No training resources available"
          description="BOMA Team administrators have not published resources for this view yet."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((res) => (
            <Card
              key={res.id}
              className="border-0 rounded-xl hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 flex flex-col"
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base font-semibold text-slate-900">{res.title}</CardTitle>
                  <Badge className="uppercase text-[10px] bg-teal-50 text-teal-700 hover:bg-teal-50 border-0">
                    {res.type}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-4 text-sm text-zinc-600">
                {res.description ? <p>{res.description}</p> : null}
                {res.type === "video" && res.url_or_storage_key.includes("embed") ? (
                  <div className="aspect-video w-full overflow-hidden rounded-md border border-border bg-zinc-100">
                    <iframe
                      src={res.url_or_storage_key}
                      title={res.title}
                      className="h-full w-full"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <a
                    href={res.url_or_storage_key}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
                  >
                    {res.type === "video" ? (
                      <PlayCircle className="h-4 w-4" />
                    ) : (
                      <FileText className="h-4 w-4" />
                    )}
                    Open Resource
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
