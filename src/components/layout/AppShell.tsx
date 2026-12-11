"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  ChevronRight,
  ClipboardList,
  CreditCard,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  RefreshCw,
  Search,
  ShieldAlert,
  Tags,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLogout, useSession, getRoleHomePath, getRoleLoginPath } from "@/lib/auth/use-session";
import type { UserRole } from "@/lib/api/schemas/common";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_LABELS: Record<UserRole, string> = {
  PM: "Property Manager",
  VENDOR: "Vendor Partner",
  BOMA_TEAM: "Administrator",
  OPERATOR: "Operator",
};

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  PM: [
    { label: "My RFPs", href: "/pm/rfps", icon: ClipboardList },
    { label: "My Properties", href: "/pm/properties", icon: Building2 },
    { label: "Find Vendors", href: "/pm/vendors", icon: Search },
    { label: "Training", href: "/pm/training", icon: GraduationCap },
    { label: "My Profile", href: "/pm/profile", icon: UserCircle },
  ],
  VENDOR: [
    { label: "Opportunities", href: "/vendor/opportunities", icon: FolderKanban },
    { label: "My Bids", href: "/vendor/bids", icon: FileText },
    { label: "My Profile & Categories", href: "/vendor/profile", icon: UserCircle },
    { label: "Training Hub", href: "/vendor/training", icon: GraduationCap },
  ],
  BOMA_TEAM: [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Member Access", href: "/admin/members", icon: Users },
    { label: "Service Categories", href: "/admin/categories", icon: Tags },
    { label: "Training Resources", href: "/admin/training", icon: GraduationCap },
    { label: "Billing", href: "/admin/billing", icon: CreditCard },
    { label: "Novi Sync", href: "/admin/sync", icon: RefreshCw },
    { label: "Email Templates", href: "/admin/settings/email-templates", icon: Mail },
  ],
  OPERATOR: [
    { label: "Tenants", href: "/operator", icon: LayoutDashboard },
  ],
};

function isPathAllowedForRole(pathname: string, role: UserRole): boolean {
  if (pathname.startsWith("/pm")) return role === "PM";
  if (pathname.startsWith("/vendor")) return role === "VENDOR";
  if (pathname.startsWith("/admin")) return role === "BOMA_TEAM";
  if (pathname.startsWith("/operator")) return role === "OPERATOR";
  return true;
}

function getBreadcrumbs(pathname: string, role: UserRole, navItems: NavItem[]): string[] {
  const root = ROLE_LABELS[role];
  const matched = navItems.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );
  if (!matched) return [root];
  if (pathname === matched.href) return [root, matched.label];
  if (pathname.endsWith("/new")) return [root, matched.label, "New"];
  if (pathname.endsWith("/bids")) return [root, matched.label, "Bid Comparison"];
  if (pathname.endsWith("/import")) return [root, matched.label, "Bulk CSV Import"];
  return [root, matched.label, "Detail"];
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isLoading } = useSession();
  const logout = useLogout();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
        Loading workspace...
      </div>
    );
  }

  if (!session) {
    const inferredRole: UserRole = pathname.startsWith("/vendor")
      ? "VENDOR"
      : pathname.startsWith("/admin")
        ? "BOMA_TEAM"
        : pathname.startsWith("/operator")
          ? "OPERATOR"
          : "PM";
    router.replace(getRoleLoginPath(inferredRole));
    return null;
  }

  const { user, organization, tenant } = session;

  if (tenant?.billing_status === "suspended" && user.role !== "BOMA_TEAM" && user.role !== "OPERATOR") {
    router.replace("/suspended");
    return null;
  }

  const navItems = NAV_BY_ROLE[user.role] ?? [];
  const allowed = isPathAllowedForRole(pathname, user.role);
  const breadcrumbs = getBreadcrumbs(pathname, user.role, navItems);
  const initials = `${user.first_name[0] ?? ""}${user.last_name[0] ?? ""}`.toUpperCase();

  const sidebarContent = (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#0B192C] to-[#0F243E] text-slate-200">
      <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/20 ring-1 ring-teal-400/40 text-xs font-bold tracking-tight text-teal-300">
            TB
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight text-white">TrustedBid</p>
            <p className="text-[11px] text-slate-400 truncate max-w-[145px]">{tenant?.name ?? ""}</p>
          </div>
        </div>
        <button
          type="button"
          className="lg:hidden p-1 text-slate-400 hover:text-white"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-5 pt-6 pb-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400/80">
          {ROLE_LABELS[user.role]}
        </p>
      </div>

      <nav className="flex-1 space-y-1 px-3 overflow-y-auto">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all duration-150",
                active
                  ? "bg-white/12 text-white shadow-sm ring-1 ring-white/15"
                  : "text-slate-300/80 hover:bg-white/6 hover:text-white"
              )}
            >
              {active ? (
                <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-teal-400" />
              ) : null}
              <Icon className={cn("h-4 w-4 shrink-0 transition-colors", active ? "text-teal-300" : "text-slate-400")} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 bg-black/15">
        <div className="mb-3 px-1">
          <p className="text-xs font-medium text-white truncate">
            {user.first_name} {user.last_name}
          </p>
          <p className="text-[11px] text-slate-400 truncate">
            {organization?.name ?? (user as { organization_name?: string }).organization_name ?? ""}
          </p>
        </div>
        <button
          type="button"
          onClick={() => logout.mutate(user.role)}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background">
      <aside className="hidden lg:block w-60 shrink-0">{sidebarContent}</aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/30" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full">{sidebarContent}</aside>
        </div>
      ) : null}

      <div className="flex-1 flex flex-col min-w-0">
        {tenant?.billing_status === "past_due" ? (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-900 flex items-center justify-between">
            <span>
              Chapter subscription is <strong>Past Due</strong>. Update payment method to avoid suspension.
            </span>
            {user.role === "BOMA_TEAM" ? (
              <Link href="/admin/billing" className="font-semibold underline">
                Update Billing
              </Link>
            ) : null}
          </div>
        ) : null}

        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/70 bg-white/80 backdrop-blur-md px-4 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 truncate">
              {breadcrumbs.map((crumb, idx) => (
                <span key={crumb} className="flex items-center gap-1.5 truncate">
                  {idx > 0 ? <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300" /> : null}
                  <span className={idx === breadcrumbs.length - 1 ? "font-semibold text-slate-900" : ""}>
                    {crumb}
                  </span>
                </span>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {tenant?.name ? (
              <span className="hidden sm:inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-[11px] font-medium text-teal-700 ring-1 ring-teal-600/15">
                {tenant.name}
              </span>
            ) : null}
            <div className="flex items-center gap-2 rounded-full bg-slate-100/90 pl-1.5 pr-3 py-1">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F3D6E] text-[10px] font-semibold text-white">
                {initials}
              </span>
              <span className="hidden md:inline text-xs font-medium text-slate-700">
                {user.first_name} {user.last_name}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          {allowed ? (
            children
          ) : (
            <div className="rounded-md border border-border bg-card p-8 text-center max-w-md mx-auto mt-12 shadow-sm">
              <ShieldAlert className="h-8 w-8 text-amber-600 mx-auto mb-3" />
              <h2 className="text-lg font-semibold text-primary">403 — Access Restricted</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Your role ({ROLE_LABELS[user.role]}) does not have access to this portal section.
              </p>
              <Link
                href={getRoleHomePath(user.role)}
                className="mt-4 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Go to My Portal
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
