"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api/client";

export default function RequestAccessPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [requestedRole, setRequestedRole] = useState<"PM" | "VENDOR">("VENDOR");
  const [serviceArea, setServiceArea] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiClient.post("/api/v1/auth/request-access", {
        company_name: companyName,
        contact_name: contactName,
        email,
        requested_role: requestedRole,
        service_area: serviceArea || undefined,
      });
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAFA] px-4 py-12">
      <Card className="w-full max-w-md border-zinc-200 bg-white shadow-sm rounded-md">
        <CardHeader>
          <CardTitle className="text-xl font-semibold tracking-tight text-[#0E3A5D]">
            Request Chapter Access
          </CardTitle>
          <CardDescription>
            Submit your details for BOMA/Suburban Chicago staff approval.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {submitted ? (
            <div className="space-y-4">
              <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                Your access request has been received. BOMA Team staff will review your membership and email you once approved.
              </div>
              <Link href="/pm/login" className="block text-center text-sm font-medium text-[#0E3A5D] hover:underline">
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="company">Company Name</Label>
                <Input id="company" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="contact">Contact Full Name</Label>
                <Input id="contact" required value={contactName} onChange={(e) => setContactName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Work Email</Label>
                <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="role">Member Role</Label>
                <select
                  id="role"
                  value={requestedRole}
                  onChange={(e) => setRequestedRole(e.target.value as "PM" | "VENDOR")}
                  className="flex h-9 w-full rounded-md border border-zinc-200 bg-white px-3 py-1 text-sm"
                >
                  <option value="PM">Property Manager (Principal Member)</option>
                  <option value="VENDOR">Vendor / Contractor (Associate Member)</option>
                </select>
              </div>
              {requestedRole === "VENDOR" ? (
                <div className="space-y-1.5">
                  <Label htmlFor="area">Service Area (Optional)</Label>
                  <Input
                    id="area"
                    value={serviceArea}
                    onChange={(e) => setServiceArea(e.target.value)}
                    placeholder="e.g. DuPage County, Oak Brook, 60523"
                  />
                </div>
              ) : null}
              <Button type="submit" disabled={loading} className="w-full bg-[#0E3A5D] text-white hover:bg-[#0E3A5D]/90">
                {loading ? "Submitting..." : "Submit Request"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
