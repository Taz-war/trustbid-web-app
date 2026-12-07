"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Tags } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import type { ServiceCategory } from "@/lib/api/schemas/entities";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusChip } from "@/components/shared/StatusChip";
import { DataTable, type DataColumn } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

export default function AdminCategoriesPage() {
  const qc = useQueryClient();
  const [newName, setNewName] = useState("");

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: () => apiClient.get<ServiceCategory[]>("/api/v1/admin/categories"),
  });

  const addMutation = useMutation({
    mutationFn: () => apiClient.post("/api/v1/admin/categories", { name: newName }),
    onSuccess: () => {
      setNewName("");
      qc.invalidateQueries({ queryKey: ["admin", "categories"] });
      qc.invalidateQueries({ queryKey: ["categories"] });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (cat: ServiceCategory) =>
      apiClient.patch(`/api/v1/admin/categories/${cat.id}`, { is_active: !cat.is_active }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "categories"] });
      qc.invalidateQueries({ queryKey: ["categories"] });
    },
  });

  const columns: DataColumn<ServiceCategory>[] = [
    {
      key: "order",
      header: "Order",
      render: (c) => <span className="font-mono tabular-nums text-xs">{c.sort_order}</span>,
    },
    {
      key: "name",
      header: "Category Name",
      render: (c) => <span className="font-medium text-primary">{c.name}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (c) => (
        <StatusChip status={c.is_active ? "active" : "closed"} label={c.is_active ? "Active" : "Inactive"} />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (c) => (
        <Button size="sm" variant="outline" onClick={() => toggleMutation.mutate(c)}>
          {c.is_active ? "Deactivate" : "Activate"}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Service Categories"
        description="Maintain the master list of trades used for RFP tagging, vendor profiles, and alert matching."
      />

      <Card className="border-border bg-card shadow-sm rounded-md">
        <CardContent className="p-4 flex gap-3">
          <Input
            placeholder="New service category name..."
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <Button
            disabled={!newName.trim() || addMutation.isPending}
            onClick={() => addMutation.mutate()}
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Add Category
          </Button>
        </CardContent>
      </Card>

      <DataTable
        columns={columns}
        data={categories}
        rowKey={(c) => c.id}
        isLoading={isLoading}
        emptyIcon={<Tags className="h-8 w-8" />}
        emptyTitle="No service categories"
        emptyDescription="Add your first service category above."
      />
    </div>
  );
}
