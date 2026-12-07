"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import type { EmailTemplate } from "@/lib/api/schemas/entities";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export default function AdminEmailTemplatesPage() {
  const qc = useQueryClient();
  const { data: templates = [], isLoading } = useQuery({
    queryKey: ["admin", "email-templates"],
    queryFn: () => apiClient.get<EmailTemplate[]>("/api/v1/admin/email-templates"),
  });

  const [selectedId, setSelectedId] = useState<string>("");
  const active = templates.find((t) => t.id === selectedId) ?? templates[0] ?? null;

  const [subject, setSubject] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [bodyText, setBodyText] = useState("");
  const [saved, setSaved] = useState(false);

  const selectTemplate = (tpl: EmailTemplate) => {
    setSelectedId(tpl.id);
    setSubject(tpl.subject);
    setBodyHtml(tpl.body_html);
    setBodyText(tpl.body_text);
    setSaved(false);
  };

  const saveMutation = useMutation({
    mutationFn: () =>
      apiClient.patch(`/api/v1/admin/email-templates/${active!.id}`, {
        subject: subject || active!.subject,
        body_html: bodyHtml || active!.body_html,
        body_text: bodyText || active!.body_text,
      }),
    onSuccess: () => {
      setSaved(true);
      qc.invalidateQueries({ queryKey: ["admin", "email-templates"] });
    },
  });

  if (isLoading) {
    return <div className="p-8 text-sm text-muted-foreground">Loading email templates...</div>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Email Templates & Preview"
        description="Customize transactional notifications and inspect rendered email previews."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="border-border bg-card shadow-sm rounded-md h-fit">
          <CardHeader>
            <CardTitle className="text-base text-primary">Notification Events</CardTitle>
          </CardHeader>
          <CardContent className="p-2 space-y-1">
            {templates.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => selectTemplate(t)}
                className={`w-full text-left rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  active?.id === t.id
                    ? "bg-primary/10 text-primary"
                    : "text-zinc-600 hover:bg-zinc-100"
                }`}
              >
                <span className="font-mono text-xs">{t.event_key}</span>
              </button>
            ))}
          </CardContent>
        </Card>

        {active ? (
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-border bg-card shadow-sm rounded-md">
              <CardHeader>
                <CardTitle className="text-base text-primary">
                  Edit Template: <span className="font-mono">{active.event_key}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {saved ? (
                  <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                    Template saved.
                  </div>
                ) : null}
                <div className="space-y-1.5">
                  <Label>Subject Line</Label>
                  <Input
                    value={subject || active.subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>HTML Body</Label>
                  <Textarea
                    rows={4}
                    className="font-mono text-xs"
                    value={bodyHtml || active.body_html}
                    onChange={(e) => setBodyHtml(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Plain-Text Fallback (Required)</Label>
                  <Textarea
                    rows={3}
                    className="font-mono text-xs"
                    value={bodyText || active.body_text}
                    onChange={(e) => setBodyText(e.target.value)}
                  />
                </div>
                <div className="flex justify-end">
                  <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
                    Save Template
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card shadow-sm rounded-md overflow-hidden">
              <div className="bg-primary px-4 py-3 text-xs font-semibold text-primary-foreground">
                TrustedBid · BOMA/Suburban Chicago — Email Preview
              </div>
              <CardContent className="p-4 text-sm space-y-2">
                <p className="font-semibold text-foreground">{subject || active.subject}</p>
                <div
                  className="prose prose-sm max-w-none text-zinc-700"
                  dangerouslySetInnerHTML={{ __html: bodyHtml || active.body_html }}
                />
              </CardContent>
            </Card>
          </div>
        ) : null}
      </div>
    </div>
  );
}
