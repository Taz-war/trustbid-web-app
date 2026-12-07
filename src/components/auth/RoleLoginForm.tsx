"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useLogin } from "@/lib/auth/use-session";
import { ApiError } from "@/lib/api/client";
import type { UserRole } from "@/lib/api/schemas/common";

interface RoleLoginFormProps {
  role: UserRole;
  portalTitle: string;
  portalSubtitle: string;
  demoEmail?: string;
}

export function RoleLoginForm({
  role,
  portalTitle,
  portalSubtitle,
  demoEmail,
}: RoleLoginFormProps) {
  const [email, setEmail] = useState(demoEmail ?? "");
  const [password, setPassword] = useState(demoEmail ? "password123" : "");
  const login = useLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate({ email, password, role });
  };

  const errorMessage =
    login.error instanceof ApiError
      ? login.error.message
      : login.error
        ? "Unable to sign in. Please try again."
        : null;

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#F1F5F9]">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-[#0B192C] via-[#0F2744] to-[#0E3A5D] p-12 text-white relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-teal-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/20 ring-1 ring-teal-400/40 text-xs font-bold text-teal-300">
            TB
          </div>
          <div>
            <p className="text-base font-semibold tracking-tight">TrustedBid</p>
            <p className="text-xs text-slate-400">BOMA / Suburban Chicago</p>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-teal-300 ring-1 ring-white/15">
            <ShieldCheck className="h-3.5 w-3.5" />
            Private Member Bid Marketplace
          </div>
          <h2 className="text-3xl font-semibold tracking-tight leading-tight text-white">
            Streamlined RFPs &amp; transparent bid comparisons for commercial real estate.
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Connecting BOMA Principal Property Managers with vetted Associate Member contractors inside a secure, chapter-exclusive workspace.
          </p>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          TrustedBid · BOMA/Suburban Chicago Chapter
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-[380px] space-y-6">
          <div className="lg:hidden flex items-center gap-2.5 mb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F3D6E] text-xs font-bold text-white">
              TB
            </div>
            <span className="text-base font-semibold text-slate-900">TrustedBid</span>
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {portalTitle}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">{portalSubtitle}</p>
          </div>

          <div className="rounded-2xl bg-white p-7 ring-1 ring-slate-950/[0.05] shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)]">
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMessage ? (
                <div className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
                  {errorMessage}
                </div>
              ) : null}

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-medium text-slate-700">
                  Work Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="h-10 rounded-lg border-slate-200 bg-slate-50/50 focus:bg-white transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs font-medium text-slate-700">
                    Password
                  </Label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-[#0F3D6E] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-10 rounded-lg border-slate-200 bg-slate-50/50 focus:bg-white transition-colors"
                />
              </div>

              <Button type="submit" disabled={login.isPending} className="w-full h-10 mt-2">
                {login.isPending ? "Signing in..." : "Sign in"}
              </Button>
            </form>
          </div>

          <div className="text-center text-xs text-slate-500 space-y-3">
            {role !== "BOMA_TEAM" && role !== "OPERATOR" ? (
              <p>
                Need an account?{" "}
                <Link href="/request-access" className="font-medium text-[#0F3D6E] hover:underline">
                  Request chapter access
                </Link>
              </p>
            ) : null}
            <div className="flex items-center justify-center gap-3 text-[11px] text-slate-400">
              <Link href="/pm/login" className="hover:text-slate-800 transition-colors">
                PM Portal
              </Link>
              <span>·</span>
              <Link href="/vendor/login" className="hover:text-slate-800 transition-colors">
                Vendor Portal
              </Link>
              <span>·</span>
              <Link href="/admin/login" className="hover:text-slate-800 transition-colors">
                BOMA Team
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
