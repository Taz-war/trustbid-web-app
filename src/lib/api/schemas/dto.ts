import { z } from "zod";
import {
  accessRequestStatusSchema,
  billingStatusSchema,
  declineReasonSchema,
  rfpStatusSchema,
  trainingAudienceSchema,
  trainingTypeSchema,
  unionPrefSchema,
  userRoleSchema,
  uuidSchema,
} from "./common";
import {
  accessRequestSchema,
  activityEventSchema,
  attachmentSchema,
  bidDeclineSchema,
  bidSchema,
  emailTemplateSchema,
  notificationPrefsSchema,
  organizationSchema,
  propertySchema,
  rfpSchema,
  serviceCategorySchema,
  subscriptionSchema,
  syncErrorSchema,
  syncRunSchema,
  tenantSchema,
  trainingResourceSchema,
  userSchema,
} from "./entities";

// --- Auth & Session ---
export const loginRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  role: userRoleSchema, // enforced per login URL (/pm/login, /vendor/login, /admin/login)
});
export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const sessionResponseSchema = z.object({
  user: userSchema,
  organization: organizationSchema,
  tenant: tenantSchema,
});
export type SessionResponse = z.infer<typeof sessionResponseSchema>;

export const requestAccessInputSchema = z.object({
  company_name: z.string().min(2),
  contact_name: z.string().min(2),
  email: z.string().email(),
  requested_role: z.enum(["PM", "VENDOR"]),
  service_area: z.string().optional(),
});
export type RequestAccessInput = z.infer<typeof requestAccessInputSchema>;

// --- RFPs ---
export const rfpFormInputSchema = z.object({
  property_id: uuidSchema,
  category_id: uuidSchema,
  title: z.string().min(3).max(120),
  description_html: z.string().min(1),
  notes: z.string().optional(),
  due_date: z.string().min(1),
  open_budget: z.boolean().default(false),
  budget_min: z.number().nonnegative().nullable().optional(),
  budget_max: z.number().nonnegative().nullable().optional(),
  union_pref: unionPrefSchema.default("no_preference"),
  site_visit_required: z.boolean().default(false),
  site_visit_at: z.string().nullable().optional(),
  contact_user_id: uuidSchema,
  attachment_ids: z.array(uuidSchema).max(10).optional(),
});
export type RfpFormInput = z.infer<typeof rfpFormInputSchema>;

export const rfpListItemSchema = rfpSchema.extend({
  property_name: z.string(),
  category_name: z.string(),
  bids_count: z.number().int().nonnegative(),
  declines_count: z.number().int().nonnegative(),
  notified_count: z.number().int().nonnegative(),
});
export type RfpListItem = z.infer<typeof rfpListItemSchema>;

export const rfpDetailSchema = rfpListItemSchema.extend({
  property: propertySchema,
  category: serviceCategorySchema,
  contact_user: userSchema.pick({
    id: true,
    first_name: true,
    last_name: true,
    email: true,
    phone: true,
  }),
  attachments: z.array(attachmentSchema),
  my_bid: bidSchema.nullable().optional(),
  my_decline: bidDeclineSchema.nullable().optional(),
});
export type RfpDetail = z.infer<typeof rfpDetailSchema>;

// --- Bids & Declines ---
export const submitBidInputSchema = z.object({
  total_amount: z.number().positive(),
  scope_html: z.string().min(1),
  inclusions: z.string().optional(),
  exclusions: z.string().optional(),
  timeline: z.string().optional(),
  warranty: z.string().optional(),
  notes: z.string().optional(),
  attachment_ids: z.array(uuidSchema).max(10).optional(),
});
export type SubmitBidInput = z.infer<typeof submitBidInputSchema>;

export const declineBidInputSchema = z
  .object({
    reason: declineReasonSchema,
    explanation: z.string().optional(),
  })
  .refine(
    (d) => d.reason !== "other" || (d.explanation && d.explanation.trim().length > 0),
    { message: "Please provide an explanation when selecting Other", path: ["explanation"] }
  );
export type DeclineBidInput = z.infer<typeof declineBidInputSchema>;

export const bidComparisonItemSchema = bidSchema.extend({
  vendor_name: z.string(),
  submitted_by_name: z.string(),
  attachments: z.array(attachmentSchema),
});
export type BidComparisonItem = z.infer<typeof bidComparisonItemSchema>;

export const bidComparisonResponseSchema = z.object({
  rfp: rfpDetailSchema,
  bids: z.array(bidComparisonItemSchema),
  declines: z.array(
    bidDeclineSchema.extend({
      vendor_name: z.string(),
    })
  ),
  stats: z.object({
    low: z.number().nullable(),
    high: z.number().nullable(),
    average: z.number().nullable(),
    spread: z.number().nullable(),
  }),
});
export type BidComparisonResponse = z.infer<typeof bidComparisonResponseSchema>;

// --- Properties ---
export const propertyInputSchema = z.object({
  name: z.string().min(2),
  address: z.string().min(4),
  type: z.string().min(2),
  rentable_sf: z.number().int().nonnegative().nullable().optional(),
  building_count: z.number().int().positive().nullable().optional(),
});
export type PropertyInput = z.infer<typeof propertyInputSchema>;

// --- Vendors Directory ---
export const vendorDirectoryItemSchema = organizationSchema.extend({
  categories: z.array(serviceCategorySchema),
  primary_contact: z
    .object({
      first_name: z.string(),
      last_name: z.string(),
      email: z.string().email(),
      phone: z.string().nullable(),
    })
    .nullable(),
  last_active_at: z.string().nullable(),
});
export type VendorDirectoryItem = z.infer<typeof vendorDirectoryItemSchema>;

// --- Profile ---
export const updateProfileInputSchema = z.object({
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().nullable().optional(),
  job_title: z.string().nullable().optional(),
  notification_prefs: notificationPrefsSchema.optional(),
  // Vendor-only fields
  description: z.string().nullable().optional(),
  service_geography: z.string().nullable().optional(),
  category_ids: z.array(uuidSchema).optional(),
});
export type UpdateProfileInput = z.infer<typeof updateProfileInputSchema>;

// --- Admin: Dashboard ---
export const adminDashboardResponseSchema = z.object({
  metrics: z.object({
    active_pms_90d: z.number().int(),
    active_vendors_90d: z.number().int(),
    rfps_mtd: z.number().int(),
    rfps_ytd: z.number().int(),
    bids_mtd: z.number().int(),
    bids_ytd: z.number().int(),
    bid_response_rate_90d: z.number(),
    bids_awarded_mtd: z.number().int(),
    bids_awarded_ytd: z.number().int(),
    total_dollars_transacted: z.number(),
  }),
  top_companies: z.array(z.object({ name: z.string(), count: z.number().int() })),
  top_services: z.array(z.object({ name: z.string(), count: z.number().int() })),
  recent_activity: z.array(activityEventSchema),
  engagement_chart: z.array(
    z.object({ month: z.string(), rfps: z.number().int(), bids: z.number().int() })
  ),
});
export type AdminDashboardResponse = z.infer<typeof adminDashboardResponseSchema>;

// --- Admin: CSV Import ---
export const csvImportResultSchema = z.object({
  created: z.number().int(),
  updated: z.number().int(),
  skipped: z.number().int(),
  errors: z.array(z.object({ row: z.number().int(), message: z.string() })),
});
export type CsvImportResult = z.infer<typeof csvImportResultSchema>;

// --- Admin: Billing ---
export const invoiceItemSchema = z.object({
  id: z.string(),
  date: z.string(),
  amount_cents: z.number().int(),
  status: z.enum(["paid", "open", "void", "uncollectible"]),
  pdf_url: z.string().nullable(),
});
export type InvoiceItem = z.infer<typeof invoiceItemSchema>;

export const billingOverviewSchema = z.object({
  status: billingStatusSchema,
  subscription: subscriptionSchema.nullable(),
  monthly_amount_cents: z.number().int(),
  card_last4: z.string().nullable(),
  card_brand: z.string().nullable(),
  invoices: z.array(invoiceItemSchema),
});
export type BillingOverview = z.infer<typeof billingOverviewSchema>;

// --- Admin: Sync ---
export const syncOverviewSchema = z.object({
  runs: z.array(syncRunSchema),
  latest_errors: z.array(syncErrorSchema),
});
export type SyncOverview = z.infer<typeof syncOverviewSchema>;

// --- Re-exports for convenience ---
export {
  accessRequestSchema,
  accessRequestStatusSchema,
  emailTemplateSchema,
  rfpStatusSchema,
  serviceCategorySchema,
  trainingAudienceSchema,
  trainingResourceSchema,
  trainingTypeSchema,
};
