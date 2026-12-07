"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { GraduationCap, Plus } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import type { TrainingResource } from "@/lib/api/schemas/entities";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusChip } from "@/components/shared/StatusChip";
import { DataTable, type DataColumn } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminTrainingPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<"video" | "pdf" | "word">("video");
  const [audience, setAudience] = useState<"PM" | "VENDOR" | "BOTH">("BOTH");
  const [url, setUrl] = useState("");

  const { data: resources = [], isLoading } = useQuery({
    queryKey: ["admin", "training"],
    queryFn: () => apiClient.get<TrainingResource[]>("/api/v1/admin/training"),
  });

  const addMutation = useMutation({
    mutationFn: () =>
      apiClient.post("/api/v1/admin/training", {
        title,
        description: description || undefined,
        type,
        audience,
        url_or_storage_key: url,
      }),
    onSuccess: () => {
      setOpen(false);
      setTitle("");
      setDescription("");
      setUrl("");
      qc.invalidateQueries({ queryKey: ["admin", "training"] });
      qc.invalidateQueries({ queryKey: ["training"] });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (res: TrainingResource) =>
      apiClient.patch(`/api/v1/admin/training/${res.id}`, { is_active: !res.is_active }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "training"] });
      qc.invalidateQueries({ queryKey: ["training"] });
    },
  });

  const columns: DataColumn<TrainingResource>[] = [
    {
      key: "title",
      header: "Title",
      render: (r) => <span className="font-medium text-primary">{r.title}</span>,
    },
    {
      key: "type",
      header: "Type",
      render: (r) => <Badge variant="secondary" className="uppercase text-[10px]">{r.type}</Badge>,
    },
    {
      key: "audience",
      header: "Audience",
      render: (r) => <span className="text-sm">{r.audience}</span>,
    },
    {
      key: "status",
      header: "Publish State",
      render: (r) => (
        <StatusChip status={r.is_active ? "active" : "closed"} label={r.is_active ? "Active" : "Inactive"} />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (r) => (
        <Button size="sm" variant="outline" onClick={() => toggleMutation.mutate(r)}>
          {r.is_active ? "Unpublish" : "Publish"}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Training Resources Library"
        description="Manage PM-facing and Vendor-facing training videos and documents."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" />
            Add Resource
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={resources}
        rowKey={(r) => r.id}
        isLoading={isLoading}
        emptyIcon={<GraduationCap className="h-8 w-8" />}
        emptyTitle="No training resources yet"
        emptyDescription="Add a video embed or document to help members onboard."
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card border-border rounded-md sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-primary">Add Training Resource</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="tr-title">Title *</Label>
              <Input id="tr-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="tr-type">Type</Label>
                <select
                  id="tr-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as "video" | "pdf" | "word")}
                  className="flex h-9 w-full rounded-md border border-border bg-card px-3 text-sm"
                >
                  <option value="video">Video (YouTube/Vimeo)</option>
                  <option value="pdf">PDF</option>
                  <option value="word">Word</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tr-aud">Audience</Label>
                <select
                  id="tr-aud"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value as "PM" | "VENDOR" | "BOTH")}
                  className="flex h-9 w-full rounded-md border border-border bg-card px-3 text-sm"
                >
                  <option value="PM">PM-facing</option>
                  <option value="VENDOR">Vendor-facing</option>
                  <option value="BOTH">Both</option>
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tr-url">Embed URL or Document Link *</Label>
              <Input id="tr-url" value={url} onChange={(e) => setUrl(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tr-desc">Short Description</Label>
              <Input id="tr-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button disabled={!title || !url || addMutation.isPending} onClick={() => addMutation.mutate()}>
              Save Resource
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
