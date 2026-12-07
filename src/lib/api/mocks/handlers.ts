import { http, HttpResponse } from "msw";
import type { UserRole } from "../schemas/common";
import type {
  AccessRequest,
  Attachment,
  Bid,
  BidDecline,
  Property,
  Rfp,
  User,
} from "../schemas/entities";
import type {
  AdminDashboardResponse,
  BidComparisonResponse,
  BillingOverview,
  DeclineBidInput,
  LoginRequest,
  PropertyInput,
  RequestAccessInput,
  RfpDetail,
  RfpFormInput,
  RfpListItem,
  SessionResponse,
  SubmitBidInput,
  UpdateProfileInput,
  VendorDirectoryItem,
} from "../schemas/dto";
import { TENANT_ID } from "./seed";
import { getMockState, saveMockState } from "./store";

function requireUser(
  allowedRoles?: UserRole[]
): { user: User } | { error: HttpResponse<Record<string, unknown>> } {
  const state = getMockState();
  const user = state.currentUserId
    ? state.users.find((u) => u.id === state.currentUserId) ?? null
    : null;
  if (!user) {
    return {
      error: HttpResponse.json({ code: "UNAUTHENTICATED", message: "Not signed in" }, { status: 401 }),
    };
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return {
      error: HttpResponse.json(
        { code: "FORBIDDEN", message: "You do not have permission to access this resource." },
        { status: 403 }
      ),
    };
  }
  return { user };
}

function getSession(user: User): SessionResponse {
  const state = getMockState();
  const org = state.organizations.find((o) => o.id === user.organization_id) ?? state.organizations[0];
  return { user, organization: org, tenant: state.tenant };
}

function toRfpListItem(rfp: Rfp): RfpListItem {
  const state = getMockState();
  const prop = state.properties.find((p) => p.id === rfp.property_id);
  const cat = state.categories.find((c) => c.id === rfp.category_id);
  const rfpBids = state.bids.filter((b) => b.rfp_id === rfp.id);
  const rfpDeclines = state.declines.filter((d) => d.rfp_id === rfp.id);
  return {
    ...rfp,
    property_name: prop?.name ?? "Unknown Property",
    category_name: cat?.name ?? "Uncategorized",
    bids_count: rfpBids.length,
    declines_count: rfpDeclines.length,
    notified_count: rfp.status === "draft" ? 0 : 4,
  };
}

function toRfpDetail(rfp: Rfp, viewer: User): RfpDetail {
  const state = getMockState();
  const base = toRfpListItem(rfp);
  const prop = state.properties.find((p) => p.id === rfp.property_id) ?? state.properties[0];
  const cat = state.categories.find((c) => c.id === rfp.category_id) ?? state.categories[0];
  const contact = state.users.find((u) => u.id === rfp.contact_user_id) ?? state.users[1];
  const attachments = state.attachments.filter((a) => a.owner_type === "rfp" && a.owner_id === rfp.id);
  const myBid =
    viewer.role === "VENDOR"
      ? state.bids.find((b) => b.rfp_id === rfp.id && b.vendor_org_id === viewer.organization_id) ?? null
      : null;
  const myDecline =
    viewer.role === "VENDOR"
      ? state.declines.find((d) => d.rfp_id === rfp.id && d.vendor_org_id === viewer.organization_id) ?? null
      : null;

  return {
    ...base,
    property: prop,
    category: cat,
    contact_user: {
      id: contact.id,
      first_name: contact.first_name,
      last_name: contact.last_name,
      email: contact.email,
      phone: contact.phone,
    },
    attachments,
    my_bid: myBid,
    my_decline: myDecline,
  };
}

export const handlers = [
  // --- Auth ---
  http.post("/api/v1/auth/login", async ({ request }) => {
    const state = getMockState();
    const body = (await request.json()) as LoginRequest;
    const found = state.users.find(
      (u) => u.email.toLowerCase() === body.email.toLowerCase() && u.role === body.role
    );
    if (!found) {
      return HttpResponse.json(
        { code: "INVALID_CREDENTIALS", message: "Invalid email, password, or role for this login portal." },
        { status: 401 }
      );
    }
    if (found.status !== "active") {
      return HttpResponse.json(
        { code: "ACCOUNT_INACTIVE", message: "This account has been deactivated." },
        { status: 403 }
      );
    }
    state.currentUserId = found.id;
    saveMockState();
    return HttpResponse.json(getSession(found));
  }),

  http.post("/api/v1/auth/logout", () => {
    const state = getMockState();
    state.currentUserId = null;
    saveMockState();
    return new HttpResponse(null, { status: 204 });
  }),

  http.get("/api/v1/auth/session", () => {
    const auth = requireUser();
    if ("error" in auth) return auth.error;
    return HttpResponse.json(getSession(auth.user));
  }),

  http.post("/api/v1/auth/request-access", async ({ request }) => {
    const state = getMockState();
    const body = (await request.json()) as RequestAccessInput;
    const item: AccessRequest = {
      id: crypto.randomUUID(),
      tenant_id: TENANT_ID,
      company_name: body.company_name,
      contact_name: body.contact_name,
      email: body.email,
      requested_role: body.requested_role,
      service_area: body.service_area ?? null,
      status: "pending",
      reviewed_by: null,
      reviewed_at: null,
      created_at: new Date().toISOString(),
    };
    state.accessRequests.unshift(item);
    saveMockState();
    return HttpResponse.json(item, { status: 201 });
  }),

  http.post("/api/v1/auth/forgot-password", () => new HttpResponse(null, { status: 204 })),
  http.post("/api/v1/auth/reset-password", () => new HttpResponse(null, { status: 204 })),
  http.post("/api/v1/auth/verify-email", () => new HttpResponse(null, { status: 204 })),

  // --- PM RFPs (strict org isolation) ---
  http.get("/api/v1/pm/rfps", ({ request }) => {
    const auth = requireUser(["PM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const url = new URL(request.url);
    const status = url.searchParams.get("status");
    const pmPropIds = new Set(
      state.properties.filter((p) => p.organization_id === auth.user.organization_id).map((p) => p.id)
    );
    const list = state.rfps.filter(
      (r) => pmPropIds.has(r.property_id) && (!status || r.status === status)
    );
    return HttpResponse.json(list.map(toRfpListItem));
  }),

  http.post("/api/v1/pm/rfps", async ({ request }) => {
    const auth = requireUser(["PM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const body = (await request.json()) as RfpFormInput;
    const id = crypto.randomUUID();
    const created: Rfp = {
      id,
      tenant_id: TENANT_ID,
      property_id: body.property_id,
      category_id: body.category_id,
      created_by: auth.user.id,
      contact_user_id: body.contact_user_id || auth.user.id,
      title: body.title,
      description_html: body.description_html,
      notes: body.notes ?? null,
      due_date: body.due_date,
      open_budget: body.open_budget,
      budget_min: body.budget_min ?? null,
      budget_max: body.budget_max ?? null,
      union_pref: body.union_pref,
      site_visit_required: body.site_visit_required,
      site_visit_at: body.site_visit_at ?? null,
      status: "draft",
      published_at: null,
      closed_at: null,
      awarded_bid_id: null,
      awarded_at: null,
    };
    state.rfps.unshift(created);
    if (body.attachment_ids?.length) {
      for (const att of state.attachments) {
        if (body.attachment_ids.includes(att.id)) att.owner_id = id;
      }
    }
    saveMockState();
    return HttpResponse.json(toRfpDetail(created, auth.user), { status: 201 });
  }),

  http.get("/api/v1/pm/rfps/:id", ({ params }) => {
    const auth = requireUser(["PM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const found = state.rfps.find((r) => r.id === params.id);
    if (!found) return HttpResponse.json({ code: "NOT_FOUND", message: "RFP not found" }, { status: 404 });
    const prop = state.properties.find((p) => p.id === found.property_id);
    if (prop?.organization_id !== auth.user.organization_id) {
      return HttpResponse.json({ code: "FORBIDDEN", message: "Access denied" }, { status: 403 });
    }
    return HttpResponse.json(toRfpDetail(found, auth.user));
  }),

  http.patch("/api/v1/pm/rfps/:id", async ({ params, request }) => {
    const auth = requireUser(["PM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const found = state.rfps.find((r) => r.id === params.id);
    if (!found) return HttpResponse.json({ code: "NOT_FOUND", message: "RFP not found" }, { status: 404 });
    const body = (await request.json()) as Partial<RfpFormInput>;
    Object.assign(found, {
      property_id: body.property_id ?? found.property_id,
      category_id: body.category_id ?? found.category_id,
      title: body.title ?? found.title,
      description_html: body.description_html ?? found.description_html,
      notes: body.notes !== undefined ? body.notes : found.notes,
      due_date: body.due_date ?? found.due_date,
      open_budget: body.open_budget ?? found.open_budget,
      budget_min: body.budget_min !== undefined ? body.budget_min : found.budget_min,
      budget_max: body.budget_max !== undefined ? body.budget_max : found.budget_max,
      union_pref: body.union_pref ?? found.union_pref,
      site_visit_required: body.site_visit_required ?? found.site_visit_required,
      site_visit_at: body.site_visit_at !== undefined ? body.site_visit_at : found.site_visit_at,
    });
    if (body.attachment_ids?.length) {
      for (const att of state.attachments) {
        if (body.attachment_ids.includes(att.id)) att.owner_id = found.id;
      }
    }
    saveMockState();
    return HttpResponse.json(toRfpDetail(found, auth.user));
  }),

  http.post("/api/v1/pm/rfps/:id/publish", ({ params }) => {
    const auth = requireUser(["PM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const found = state.rfps.find((r) => r.id === params.id);
    if (!found) return HttpResponse.json({ code: "NOT_FOUND", message: "RFP not found" }, { status: 404 });
    found.status = "active";
    found.published_at = new Date().toISOString();
    saveMockState();
    return HttpResponse.json(toRfpDetail(found, auth.user));
  }),

  http.post("/api/v1/pm/rfps/:id/close", ({ params }) => {
    const auth = requireUser(["PM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const found = state.rfps.find((r) => r.id === params.id);
    if (!found) return HttpResponse.json({ code: "NOT_FOUND", message: "RFP not found" }, { status: 404 });
    found.status = "closed";
    found.closed_at = new Date().toISOString();
    saveMockState();
    return HttpResponse.json(toRfpDetail(found, auth.user));
  }),

  http.post("/api/v1/pm/rfps/:id/cancel", ({ params }) => {
    const auth = requireUser(["PM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const found = state.rfps.find((r) => r.id === params.id);
    if (!found) return HttpResponse.json({ code: "NOT_FOUND", message: "RFP not found" }, { status: 404 });
    found.status = "cancelled";
    saveMockState();
    return HttpResponse.json(toRfpDetail(found, auth.user));
  }),

  http.get("/api/v1/pm/rfps/:id/bids", ({ params }) => {
    const auth = requireUser(["PM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const found = state.rfps.find((r) => r.id === params.id);
    if (!found) return HttpResponse.json({ code: "NOT_FOUND", message: "RFP not found" }, { status: 404 });
    const rfpBids = state.bids.filter((b) => b.rfp_id === found.id);
    const amounts = rfpBids.map((b) => b.total_amount);
    const low = amounts.length ? Math.min(...amounts) : null;
    const high = amounts.length ? Math.max(...amounts) : null;
    const average = amounts.length ? amounts.reduce((a, b) => a + b, 0) / amounts.length : null;
    const spread = low !== null && high !== null ? high - low : null;

    const res: BidComparisonResponse = {
      rfp: toRfpDetail(found, auth.user),
      bids: rfpBids.map((b) => {
        const org = state.organizations.find((o) => o.id === b.vendor_org_id);
        const u = state.users.find((usr) => usr.id === b.submitted_by);
        return {
          ...b,
          vendor_name: org?.name ?? "Vendor",
          submitted_by_name: u ? `${u.first_name} ${u.last_name}` : "Estimator",
          attachments: state.attachments.filter((a) => a.owner_type === "bid" && a.owner_id === b.id),
        };
      }),
      declines: state.declines
        .filter((d) => d.rfp_id === found.id)
        .map((d) => ({
          ...d,
          vendor_name: state.organizations.find((o) => o.id === d.vendor_org_id)?.name ?? "Vendor",
        })),
      stats: { low, high, average, spread },
    };
    return HttpResponse.json(res);
  }),

  http.post("/api/v1/pm/rfps/:id/award", async ({ params, request }) => {
    const auth = requireUser(["PM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const { bid_id } = (await request.json()) as { bid_id: string };
    const found = state.rfps.find((r) => r.id === params.id);
    if (!found) return HttpResponse.json({ code: "NOT_FOUND", message: "RFP not found" }, { status: 404 });
    found.awarded_bid_id = bid_id;
    found.awarded_at = new Date().toISOString();
    found.status = "closed";
    for (const b of state.bids.filter((x) => x.rfp_id === found.id)) {
      b.status = b.id === bid_id ? "awarded" : "not_selected";
    }
    saveMockState();
    return HttpResponse.json(toRfpDetail(found, auth.user));
  }),

  // --- PM Properties ---
  http.get("/api/v1/pm/properties", () => {
    const auth = requireUser(["PM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    return HttpResponse.json(
      state.properties.filter((p) => !p.deleted_at && p.organization_id === auth.user.organization_id)
    );
  }),

  http.post("/api/v1/pm/properties", async ({ request }) => {
    const auth = requireUser(["PM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const body = (await request.json()) as PropertyInput;
    const created: Property = {
      id: crypto.randomUUID(),
      tenant_id: TENANT_ID,
      organization_id: auth.user.organization_id,
      name: body.name,
      address: body.address,
      type: body.type,
      rentable_sf: body.rentable_sf ?? null,
      building_count: body.building_count ?? null,
      deleted_at: null,
    };
    state.properties.push(created);
    saveMockState();
    return HttpResponse.json(created, { status: 201 });
  }),

  http.patch("/api/v1/pm/properties/:id", async ({ params, request }) => {
    const auth = requireUser(["PM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const prop = state.properties.find(
      (p) => p.id === params.id && p.organization_id === auth.user.organization_id
    );
    if (!prop) return HttpResponse.json({ code: "NOT_FOUND", message: "Property not found" }, { status: 404 });
    const body = (await request.json()) as Partial<PropertyInput>;
    Object.assign(prop, body);
    saveMockState();
    return HttpResponse.json(prop);
  }),

  http.delete("/api/v1/pm/properties/:id", ({ params }) => {
    const auth = requireUser(["PM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const prop = state.properties.find(
      (p) => p.id === params.id && p.organization_id === auth.user.organization_id
    );
    if (!prop) return HttpResponse.json({ code: "NOT_FOUND", message: "Property not found" }, { status: 404 });
    prop.deleted_at = new Date().toISOString();
    saveMockState();
    return new HttpResponse(null, { status: 204 });
  }),

  // --- PM Vendors ---
  http.get("/api/v1/pm/vendors", () => {
    const auth = requireUser(["PM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const vendors: VendorDirectoryItem[] = state.organizations
      .filter((o) => o.type === "VENDOR" && o.status === "active")
      .map((o) => {
        const catIds = state.vendorCategories[o.id] ?? [];
        const contact = state.users.find((u) => u.organization_id === o.id);
        return {
          ...o,
          categories: state.categories.filter((c) => catIds.includes(c.id)),
          primary_contact: contact
            ? {
              first_name: contact.first_name,
              last_name: contact.last_name,
              email: contact.email,
              phone: contact.phone,
            }
            : null,
          last_active_at: contact?.last_login_at ?? null,
        };
      });
    return HttpResponse.json(vendors);
  }),

  // --- Vendor Opportunities & Bids (category-isolated) ---
  http.get("/api/v1/vendor/opportunities", () => {
    const auth = requireUser(["VENDOR"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const allowedCats = new Set(state.vendorCategories[auth.user.organization_id] ?? []);
    const open = state.rfps.filter(
      (r) => r.status === "active" && (allowedCats.size === 0 || allowedCats.has(r.category_id))
    );
    return HttpResponse.json(open.map(toRfpListItem));
  }),

  http.get("/api/v1/vendor/opportunities/:id", ({ params }) => {
    const auth = requireUser(["VENDOR"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const found = state.rfps.find((r) => r.id === params.id);
    if (!found) return HttpResponse.json({ code: "NOT_FOUND", message: "RFP not found" }, { status: 404 });
    return HttpResponse.json(toRfpDetail(found, auth.user));
  }),

  http.post("/api/v1/vendor/opportunities/:id/bid", async ({ params, request }) => {
    const auth = requireUser(["VENDOR"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const body = (await request.json()) as SubmitBidInput;
    const created: Bid = {
      id: crypto.randomUUID(),
      tenant_id: TENANT_ID,
      rfp_id: String(params.id),
      vendor_org_id: auth.user.organization_id,
      submitted_by: auth.user.id,
      total_amount: body.total_amount,
      scope_html: body.scope_html,
      inclusions: body.inclusions ?? null,
      exclusions: body.exclusions ?? null,
      timeline: body.timeline ?? null,
      warranty: body.warranty ?? null,
      notes: body.notes ?? null,
      status: "submitted",
      submitted_at: new Date().toISOString(),
    };
    state.bids.push(created);
    if (body.attachment_ids?.length) {
      for (const att of state.attachments) {
        if (body.attachment_ids.includes(att.id)) att.owner_id = created.id;
      }
    }
    saveMockState();
    return HttpResponse.json(created, { status: 201 });
  }),

  http.post("/api/v1/vendor/opportunities/:id/decline", async ({ params, request }) => {
    const auth = requireUser(["VENDOR"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const body = (await request.json()) as DeclineBidInput;
    const created: BidDecline = {
      id: crypto.randomUUID(),
      tenant_id: TENANT_ID,
      rfp_id: String(params.id),
      vendor_org_id: auth.user.organization_id,
      declined_by: auth.user.id,
      reason: body.reason,
      explanation: body.explanation ?? null,
      declined_at: new Date().toISOString(),
    };
    state.declines.push(created);
    saveMockState();
    return HttpResponse.json(created, { status: 201 });
  }),

  http.get("/api/v1/vendor/bids", () => {
    const auth = requireUser(["VENDOR"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const myBids = state.bids
      .filter((b) => b.vendor_org_id === auth.user.organization_id)
      .map((b) => {
        const rfp = state.rfps.find((r) => r.id === b.rfp_id);
        const prop = state.properties.find((p) => p.id === rfp?.property_id);
        return {
          ...b,
          rfp_title: rfp?.title ?? "RFP",
          property_name: prop?.name ?? "Property",
          due_date: rfp?.due_date ?? b.submitted_at,
        };
      });
    return HttpResponse.json(myBids);
  }),

  // --- Shared Member ---
  http.get("/api/v1/categories", () => {
    const state = getMockState();
    return HttpResponse.json(state.categories.filter((c) => c.is_active));
  }),

  http.get("/api/v1/training", () => {
    const auth = requireUser();
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const role = auth.user.role;
    const filtered = state.trainingResources.filter(
      (t) =>
        t.is_active &&
        (role === "BOMA_TEAM" ||
          t.audience === "BOTH" ||
          (role === "PM" && t.audience === "PM") ||
          (role === "VENDOR" && t.audience === "VENDOR"))
    );
    return HttpResponse.json(filtered);
  }),

  http.patch("/api/v1/profile", async ({ request }) => {
    const auth = requireUser();
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const body = (await request.json()) as UpdateProfileInput;
    Object.assign(auth.user, {
      first_name: body.first_name,
      last_name: body.last_name,
      email: body.email,
      phone: body.phone ?? null,
      job_title: body.job_title ?? null,
      notification_prefs: body.notification_prefs ?? auth.user.notification_prefs,
    });
    const org = state.organizations.find((o) => o.id === auth.user.organization_id);
    if (org && auth.user.role === "VENDOR") {
      if (body.description !== undefined) org.description = body.description;
      if (body.service_geography !== undefined) org.service_geography = body.service_geography;
      if (body.category_ids !== undefined) state.vendorCategories[org.id] = body.category_ids;
    }
    saveMockState();
    return HttpResponse.json(getSession(auth.user));
  }),

  http.post("/api/v1/profile/password", () => new HttpResponse(null, { status: 204 })),

  http.get("/api/v1/vendor/my-categories", () => {
    const auth = requireUser(["VENDOR"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    return HttpResponse.json(state.vendorCategories[auth.user.organization_id] ?? []);
  }),

  http.post("/api/v1/attachments", async ({ request }) => {
    const auth = requireUser();
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const form = await request.formData();
    const file = form.get("file") as File | null;
    const ownerType = (form.get("owner_type") as Attachment["owner_type"]) ?? "rfp";
    const ownerId = (form.get("owner_id") as string) ?? crypto.randomUUID();
    const att: Attachment = {
      id: crypto.randomUUID(),
      tenant_id: TENANT_ID,
      owner_type: ownerType,
      owner_id: ownerId,
      storage_key: `tenant/${TENANT_ID}/${file?.name ?? "file.pdf"}`,
      filename: file?.name ?? "document.pdf",
      mime_type: file?.type || "application/pdf",
      size_bytes: file?.size ?? 1024,
      uploaded_by: auth.user.id,
      scan_status: "clean",
    };
    state.attachments.push(att);
    saveMockState();
    return HttpResponse.json(att, { status: 201 });
  }),

  http.delete("/api/v1/attachments/:id", ({ params }) => {
    const auth = requireUser();
    if ("error" in auth) return auth.error;
    const state = getMockState();
    state.attachments = state.attachments.filter((a) => a.id !== params.id);
    saveMockState();
    return new HttpResponse(null, { status: 204 });
  }),

  // --- Admin (BOMA_TEAM only) ---
  http.get("/api/v1/admin/dashboard", () => {
    const auth = requireUser(["BOMA_TEAM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const res: AdminDashboardResponse = {
      metrics: {
        active_pms_90d: 18,
        active_vendors_90d: 42,
        rfps_mtd: state.rfps.length + 5,
        rfps_ytd: state.rfps.length + 52,
        bids_mtd: state.bids.length + 18,
        bids_ytd: state.bids.length + 147,
        bid_response_rate_90d: 0.68,
        bids_awarded_mtd: 4,
        bids_awarded_ytd: 31,
        total_dollars_transacted: 2845000,
      },
      top_companies: [
        { name: "Oakbrook Commercial Properties", count: 14 },
        { name: "Midwest Mechanical Solutions", count: 11 },
      ],
      top_services: [
        { name: "HVAC & Mechanical", count: 18 },
        { name: "Roofing & Waterproofing", count: 12 },
      ],
      recent_activity: state.activityEvents,
      engagement_chart: [
        { month: "Jul", rfps: 4, bids: 11 },
        { month: "Aug", rfps: 6, bids: 15 },
        { month: "Sep", rfps: 5, bids: 14 },
        { month: "Oct", rfps: 8, bids: 21 },
        { month: "Nov", rfps: 6, bids: 17 },
        { month: "Dec", rfps: 7, bids: 19 },
      ],
    };
    return HttpResponse.json(res);
  }),

  http.get("/api/v1/admin/access-requests", ({ request }) => {
    const auth = requireUser(["BOMA_TEAM"]);
    if ("error" in auth) return auth.error;
    const url = new URL(request.url);
    const status = url.searchParams.get("status");
    const list = getMockState().accessRequests;
    return HttpResponse.json(
      status && status !== "all" ? list.filter((r) => r.status === status) : list
    );
  }),

  http.post("/api/v1/admin/access-requests/:id/approve", ({ params }) => {
    const auth = requireUser(["BOMA_TEAM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const req = state.accessRequests.find((r) => r.id === params.id);
    if (!req) return HttpResponse.json({ code: "NOT_FOUND", message: "Not found" }, { status: 404 });
    req.status = "approved";
    req.reviewed_by = auth.user.id;
    req.reviewed_at = new Date().toISOString();
    const orgId = crypto.randomUUID();
    state.organizations.push({
      id: orgId,
      tenant_id: TENANT_ID,
      name: req.company_name,
      type: req.requested_role,
      description: null,
      service_geography: req.service_area,
      novi_member_id: null,
      novi_member_type: null,
      status: "active",
      deactivated_at: null,
    });
    const [first, ...rest] = req.contact_name.split(" ");
    state.users.push({
      id: crypto.randomUUID(),
      tenant_id: TENANT_ID,
      organization_id: orgId,
      auth_provider_id: null,
      email: req.email,
      first_name: first || req.contact_name,
      last_name: rest.join(" ") || "Member",
      phone: null,
      job_title: null,
      role: req.requested_role,
      status: "active",
      email_verified_at: new Date().toISOString(),
      last_login_at: null,
      notification_prefs: { bid_submitted: true, due_date_reminders: true, system_announcements: true },
    });
    saveMockState();
    return HttpResponse.json(req);
  }),

  http.post("/api/v1/admin/access-requests/:id/decline", ({ params }) => {
    const auth = requireUser(["BOMA_TEAM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const req = state.accessRequests.find((r) => r.id === params.id);
    if (!req) return HttpResponse.json({ code: "NOT_FOUND", message: "Not found" }, { status: 404 });
    req.status = "declined";
    req.reviewed_by = auth.user.id;
    req.reviewed_at = new Date().toISOString();
    saveMockState();
    return HttpResponse.json(req);
  }),

  http.get("/api/v1/admin/members", () => {
    const auth = requireUser(["BOMA_TEAM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    return HttpResponse.json(
      state.users.map((u) => ({
        ...u,
        organization_name: state.organizations.find((o) => o.id === u.organization_id)?.name ?? "",
      }))
    );
  }),

  http.post("/api/v1/admin/members/:id/deactivate", ({ params }) => {
    const auth = requireUser(["BOMA_TEAM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const u = state.users.find((x) => x.id === params.id);
    if (!u) return HttpResponse.json({ code: "NOT_FOUND", message: "Not found" }, { status: 404 });
    u.status = u.status === "active" ? "inactive" : "active";
    saveMockState();
    return HttpResponse.json(u);
  }),

  http.get("/api/v1/admin/sync", () => {
    const auth = requireUser(["BOMA_TEAM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    return HttpResponse.json({ runs: state.syncRuns, latest_errors: state.syncErrors });
  }),

  http.post("/api/v1/admin/sync/run", () => {
    const auth = requireUser(["BOMA_TEAM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const now = new Date().toISOString();
    const run = {
      id: crypto.randomUUID(),
      tenant_id: TENANT_ID,
      trigger: "manual" as const,
      started_at: now,
      finished_at: now,
      created_count: 1,
      updated_count: state.users.length,
      deactivated_count: 0,
      error_count: 0,
    };
    state.syncRuns.unshift(run);
    saveMockState();
    return HttpResponse.json(run, { status: 202 });
  }),

  http.get("/api/v1/admin/categories", () => {
    const auth = requireUser(["BOMA_TEAM"]);
    if ("error" in auth) return auth.error;
    return HttpResponse.json(getMockState().categories);
  }),

  http.post("/api/v1/admin/categories", async ({ request }) => {
    const auth = requireUser(["BOMA_TEAM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const body = (await request.json()) as { name: string };
    const cat = {
      id: crypto.randomUUID(),
      tenant_id: TENANT_ID,
      name: body.name,
      is_active: true,
      sort_order: state.categories.length + 1,
    };
    state.categories.push(cat);
    saveMockState();
    return HttpResponse.json(cat, { status: 201 });
  }),

  http.patch("/api/v1/admin/categories/:id", async ({ params, request }) => {
    const auth = requireUser(["BOMA_TEAM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const cat = state.categories.find((c) => c.id === params.id);
    if (!cat) return HttpResponse.json({ code: "NOT_FOUND", message: "Not found" }, { status: 404 });
    const body = (await request.json()) as Partial<typeof cat>;
    Object.assign(cat, body);
    saveMockState();
    return HttpResponse.json(cat);
  }),

  http.get("/api/v1/admin/training", () => {
    const auth = requireUser(["BOMA_TEAM"]);
    if ("error" in auth) return auth.error;
    return HttpResponse.json(getMockState().trainingResources);
  }),

  http.post("/api/v1/admin/training", async ({ request }) => {
    const auth = requireUser(["BOMA_TEAM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const body = (await request.json()) as {
      title: string;
      description?: string;
      type: "video" | "pdf" | "word";
      url_or_storage_key: string;
      audience: "PM" | "VENDOR" | "BOTH";
    };
    const res = {
      id: crypto.randomUUID(),
      tenant_id: TENANT_ID,
      title: body.title,
      description: body.description ?? null,
      type: body.type,
      url_or_storage_key: body.url_or_storage_key,
      audience: body.audience,
      cover_image_key: null,
      sort_order: state.trainingResources.length + 1,
      is_active: true,
    };
    state.trainingResources.push(res);
    saveMockState();
    return HttpResponse.json(res, { status: 201 });
  }),

  http.patch("/api/v1/admin/training/:id", async ({ params, request }) => {
    const auth = requireUser(["BOMA_TEAM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const res = state.trainingResources.find((t) => t.id === params.id);
    if (!res) return HttpResponse.json({ code: "NOT_FOUND", message: "Not found" }, { status: 404 });
    const body = (await request.json()) as Partial<typeof res>;
    Object.assign(res, body);
    saveMockState();
    return HttpResponse.json(res);
  }),

  http.get("/api/v1/admin/email-templates", () => {
    const auth = requireUser(["BOMA_TEAM"]);
    if ("error" in auth) return auth.error;
    return HttpResponse.json(getMockState().emailTemplates);
  }),

  http.patch("/api/v1/admin/email-templates/:id", async ({ params, request }) => {
    const auth = requireUser(["BOMA_TEAM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const tpl = state.emailTemplates.find((e) => e.id === params.id);
    if (!tpl) return HttpResponse.json({ code: "NOT_FOUND", message: "Not found" }, { status: 404 });
    const body = (await request.json()) as Partial<typeof tpl>;
    Object.assign(tpl, body);
    saveMockState();
    return HttpResponse.json(tpl);
  }),

  http.get("/api/v1/admin/billing", () => {
    const auth = requireUser(["BOMA_TEAM"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const res: BillingOverview = {
      status: state.tenant.billing_status,
      subscription: {
        id: "sub_1",
        tenant_id: TENANT_ID,
        stripe_subscription_id: "sub_mock_123",
        status: state.tenant.billing_status,
        current_period_end: "2027-01-01T00:00:00Z",
        grace_until: null,
        cancel_requested_at: null,
      },
      monthly_amount_cents: 49900,
      card_last4: "4242",
      card_brand: "Visa",
      invoices: [
        { id: "in_1", date: "2026-12-01T00:00:00Z", amount_cents: 49900, status: "paid", pdf_url: "#" },
        { id: "in_2", date: "2026-11-01T00:00:00Z", amount_cents: 49900, status: "paid", pdf_url: "#" },
      ],
    };
    return HttpResponse.json(res);
  }),

  // --- Operator ---
  http.get("/api/v1/operator/tenants", () => {
    const auth = requireUser(["OPERATOR"]);
    if ("error" in auth) return auth.error;
    return HttpResponse.json([getMockState().tenant]);
  }),

  http.patch("/api/v1/operator/tenants/:id", async ({ request }) => {
    const auth = requireUser(["OPERATOR"]);
    if ("error" in auth) return auth.error;
    const state = getMockState();
    const body = (await request.json()) as Partial<typeof state.tenant>;
    Object.assign(state.tenant, body);
    saveMockState();
    return HttpResponse.json(state.tenant);
  }),
];
