"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { SESSION_QUERY_KEY, useSession } from "@/lib/auth/use-session";
import type { ServiceCategory } from "@/lib/api/schemas/entities";
import type { SessionResponse } from "@/lib/api/schemas/dto";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export function MemberProfileForm({ isVendor = false }: { isVendor?: boolean }) {
  const qc = useQueryClient();
  const { data: session } = useSession();

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiClient.get<ServiceCategory[]>("/api/v1/categories"),
    enabled: isVendor,
  });

  const { data: myCategories = [] } = useQuery({
    queryKey: ["vendor", "my-categories"],
    queryFn: () => apiClient.get<string[]>("/api/v1/vendor/my-categories"),
    enabled: isVendor,
  });

  const [firstName, setFirstName] = useState(session?.user.first_name ?? "");
  const [lastName, setLastName] = useState(session?.user.last_name ?? "");
  const [email, setEmail] = useState(session?.user.email ?? "");
  const [phone, setPhone] = useState(session?.user.phone ?? "");
  const [jobTitle, setJobTitle] = useState(session?.user.job_title ?? "");
  const [prefs, setPrefs] = useState(
    session?.user.notification_prefs ?? {
      bid_submitted: true,
      due_date_reminders: true,
      system_announcements: true,
    }
  );

  const [description, setDescription] = useState(session?.organization?.description ?? "");
  const [serviceGeo, setServiceGeo] = useState(session?.organization?.service_geography ?? "");
  const [selectedCats, setSelectedCats] = useState<string[] | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const activeCategoryIds = selectedCats ?? myCategories;

  const profileMutation = useMutation({
    mutationFn: () =>
      apiClient.patch<SessionResponse>("/api/v1/profile", {
        first_name: firstName,
        last_name: lastName,
        email,
        phone: phone || null,
        job_title: jobTitle || null,
        notification_prefs: prefs,
        ...(isVendor
          ? {
              description: description || null,
              service_geography: serviceGeo || null,
              category_ids: activeCategoryIds,
            }
          : {}),
      }),
    onSuccess: (updated) => {
      qc.setQueryData(SESSION_QUERY_KEY, updated);
      qc.invalidateQueries({ queryKey: ["vendor", "my-categories"] });
      qc.invalidateQueries({ queryKey: ["vendor", "opportunities"] });
      setSavedNotice("Profile saved.");
    },
  });

  const passwordMutation = useMutation({
    mutationFn: () =>
      apiClient.post("/api/v1/profile/password", {
        current_password: currentPassword,
        new_password: newPassword,
      }),
    onSuccess: () => {
      setCurrentPassword("");
      setNewPassword("");
      setSavedNotice("Password updated.");
    },
  });

  const toggleCategory = (id: string) => {
    const current = new Set(activeCategoryIds);
    if (current.has(id)) current.delete(id);
    else current.add(id);
    setSelectedCats(Array.from(current));
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title={isVendor ? "My Profile & Categories" : "My Profile"}
        description={
          isVendor
            ? "Manage your contact details, service categories (for RFP alert matching), and geography."
            : "Manage your contact details, password, and email notification preferences."
        }
      />

      {savedNotice ? (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          {savedNotice}
        </div>
      ) : null}

      <Card className="border-0 rounded-xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-slate-900">Contact Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Company Name (Managed by BOMA Team)</Label>
            <Input
              value={
                session?.organization?.name ??
                (session?.user as { organization_name?: string })?.organization_name ??
                ""
              }
              disabled
              className="bg-zinc-50"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="fn">First Name</Label>
              <Input id="fn" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ln">Last Name</Label>
              <Input id="ln" value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="em">Email Address</Label>
              <Input id="em" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ph">Phone Number</Label>
              <Input id="ph" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="jt">Job Title (Optional)</Label>
            <Input id="jt" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
          </div>

          {isVendor ? (
            <div className="space-y-4 border-t border-border pt-4">
              <div className="space-y-1.5">
                <Label htmlFor="desc">Company Description (Shown in Find Vendors)</Label>
                <Textarea id="desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="geo">Service Geography (Cities, Metro Area, or Zip Codes)</Label>
                <Input id="geo" value={serviceGeo} onChange={(e) => setServiceGeo(e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label>Service Categories (Drives RFP Alert Matching)</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {categories.map((c) => {
                    const checked = activeCategoryIds.includes(c.id);
                    return (
                      <label
                        key={c.id}
                        className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm cursor-pointer transition-all ${
                          checked
                            ? "bg-teal-50/80 text-teal-900 ring-1 ring-teal-500/40 font-medium"
                            : "bg-slate-50/70 text-slate-700 ring-1 ring-slate-200/80 hover:bg-slate-100/70"
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="accent-teal-600 h-4 w-4 rounded"
                          checked={checked}
                          onChange={() => toggleCategory(c.id)}
                        />
                        <span>{c.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}

          <div className="space-y-2 border-t border-border pt-4">
            <Label>Email Notification Preferences</Label>
            <div className="space-y-2 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.bid_submitted}
                  onChange={(e) => setPrefs({ ...prefs, bid_submitted: e.target.checked })}
                />
                <span>Bid submission & award notifications</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.due_date_reminders}
                  onChange={(e) => setPrefs({ ...prefs, due_date_reminders: e.target.checked })}
                />
                <span>Due date reminders (7-day & 48-hour)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.system_announcements}
                  onChange={(e) => setPrefs({ ...prefs, system_announcements: e.target.checked })}
                />
                <span>BOMA chapter announcements</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button onClick={() => profileMutation.mutate()} disabled={profileMutation.isPending}>
              {profileMutation.isPending ? "Saving..." : "Save Profile"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 rounded-xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-slate-900">Change Password</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="cur-pw">Current Password</Label>
              <Input
                id="cur-pw"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-pw">New Password</Label>
              <Input
                id="new-pw"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button
              variant="outline"
              disabled={!currentPassword || newPassword.length < 8 || passwordMutation.isPending}
              onClick={() => passwordMutation.mutate()}
            >
              Update Password
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
