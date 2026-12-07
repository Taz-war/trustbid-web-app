"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Edit2, Plus, Trash2 } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import type { Property } from "@/lib/api/schemas/entities";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable, type DataColumn } from "@/components/shared/DataTable";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function PmPropertiesPage() {
  const qc = useQueryClient();
  const { data: properties = [], isLoading } = useQuery({
    queryKey: ["pm", "properties"],
    queryFn: () => apiClient.get<Property[]>("/api/v1/pm/properties"),
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Property | null>(null);
  const [deleting, setDeleting] = useState<Property | null>(null);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [type, setType] = useState("Class A Office");
  const [rentableSf, setRentableSf] = useState("");
  const [buildingCount, setBuildingCount] = useState("1");

  const openCreate = () => {
    setEditing(null);
    setName("");
    setAddress("");
    setType("Class A Office");
    setRentableSf("");
    setBuildingCount("1");
    setModalOpen(true);
  };

  const openEdit = (p: Property) => {
    setEditing(p);
    setName(p.name);
    setAddress(p.address);
    setType(p.type);
    setRentableSf(p.rentable_sf?.toString() ?? "");
    setBuildingCount(p.building_count?.toString() ?? "1");
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        name,
        address,
        type,
        rentable_sf: rentableSf ? Number(rentableSf) : null,
        building_count: buildingCount ? Number(buildingCount) : null,
      };
      return editing
        ? apiClient.patch<Property>(`/api/v1/pm/properties/${editing.id}`, payload)
        : apiClient.post<Property>("/api/v1/pm/properties", payload);
    },
    onSuccess: () => {
      setModalOpen(false);
      qc.invalidateQueries({ queryKey: ["pm", "properties"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/api/v1/pm/properties/${id}`),
    onSuccess: () => {
      setDeleting(null);
      qc.invalidateQueries({ queryKey: ["pm", "properties"] });
    },
  });

  const columns: DataColumn<Property>[] = [
    {
      key: "name",
      header: "Property Name",
      render: (p) => <span className="font-medium text-primary">{p.name}</span>,
    },
    {
      key: "address",
      header: "Address",
      render: (p) => <span className="text-sm text-zinc-600">{p.address}</span>,
    },
    {
      key: "type",
      header: "Type",
      render: (p) => <span className="text-sm text-zinc-600">{p.type}</span>,
    },
    {
      key: "sf",
      header: "Rentable SF",
      align: "right",
      render: (p) => (
        <span className="text-sm font-mono tabular-nums text-zinc-700">
          {p.rentable_sf ? p.rentable_sf.toLocaleString() : "—"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (p) => (
        <div className="inline-flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => openEdit(p)} aria-label={`Edit ${p.name}`}>
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:text-destructive"
            onClick={() => setDeleting(p)}
            aria-label={`Delete ${p.name}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Properties"
        description="Manage commercial properties in your portfolio for RFP targeting."
        actions={
          <Button onClick={openCreate}>
            <Plus className="mr-1.5 h-4 w-4" />
            Add Property
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={properties}
        rowKey={(p) => p.id}
        isLoading={isLoading}
        emptyIcon={<Building2 className="h-8 w-8" />}
        emptyTitle="No properties added yet"
        emptyDescription="Add your first building so you can attach RFPs to it."
        emptyAction={<Button onClick={openCreate}>Add Property</Button>}
      />

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="bg-card border-border rounded-md sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-primary">
              {editing ? "Edit Property" : "Add Property"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="prop-name">Property Name *</Label>
              <Input id="prop-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prop-address">Address *</Label>
              <Input id="prop-address" value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="prop-type">Building Type *</Label>
                <Input id="prop-type" value={type} onChange={(e) => setType(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prop-sf">Rentable SF</Label>
                <Input
                  id="prop-sf"
                  type="number"
                  className="font-mono tabular-nums"
                  value={rentableSf}
                  onChange={(e) => setRentableSf(e.target.value)}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!name.trim() || !address.trim() || saveMutation.isPending}
              onClick={() => saveMutation.mutate()}
            >
              {saveMutation.isPending ? "Saving..." : "Save Property"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Remove property?"
        description={`"${deleting?.name}" will be removed from your active portfolio. Historical RFPs are preserved.`}
        confirmLabel="Remove Property"
        destructive
        loading={deleteMutation.isPending}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
      />
    </div>
  );
}
