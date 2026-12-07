import { z } from "zod";
import {
  accessRequestStatusSchema,
  activeStatusSchema,
  attachmentOwnerTypeSchema,
  bidStatusSchema,
  billingStatusSchema,
  declineReasonSchema,
  isoDateSchema,
  orgTypeSchema,
  rfpStatusSchema,
  scanStatusSchema,
  syncTriggerSchema,
  trainingAudienceSchema,
  trainingTypeSchema,
  unionPrefSchema,
  userRoleSchema,
  uuidSchema,
} from "./common";

export const tenantSchema = z.object({
  id: uuidSchema,
  name: z.string(),
  slug: z.string(),
  novi_domain: z.string().nullable(),
  stripe_customer_id: z.string().nullable(),
  subscription_price_id: z.string().nullable(),
  billing_status: billingStatusSchema,
  grace_period_days: z.number().int().nonnegative(),
  timezone: z.string(),
});
export type Tenant = z.infer<typeof tenantSchema>;

export const organizationSchema = z.object({
  id: uuidSchema,
  tenant_id: uuidSchema,
  name: z.string(),
  type: orgTypeSchema,
  description: z.string().nullable(),
  service_geography: z.string().nullable(),
  novi_member_id: z.string().nullable(),
  novi_member_type: z.string().nullable(),
  status: activeStatusSchema,
  deactivated_at: isoDateSchema.nullable(),
});
export type Organization = z.infer<typeof organizationSchema>;

export const notificationPrefsSchema = z.object({
  bid_submitted: z.boolean().default(true),
  due_date_reminders: z.boolean().default(true),
  system_announcements: z.boolean().default(true),
});
export type NotificationPrefs = z.infer<typeof notificationPrefsSchema>;

export const userSchema = z.object({
  id: uuidSchema,
  tenant_id: uuidSchema,
  organization_id: uuidSchema,
  auth_provider_id: z.string().nullable(),
  email: z.string().email(),
  first_name: z.string(),
  last_name: z.string(),
  phone: z.string().nullable(),
  job_title: z.string().nullable(),
  role: userRoleSchema,
  status: activeStatusSchema,
  email_verified_at: isoDateSchema.nullable(),
  last_login_at: isoDateSchema.nullable(),
  notification_prefs: notificationPrefsSchema,
});
export type User = z.infer<typeof userSchema>;

export const accessRequestSchema = z.object({
  id: uuidSchema,
  tenant_id: uuidSchema,
  company_name: z.string(),
  contact_name: z.string(),
  email: z.string().email(),
  requested_role: z.enum(["PM", "VENDOR"]),
  service_area: z.string().nullable(),
  status: accessRequestStatusSchema,
  reviewed_by: uuidSchema.nullable(),
  reviewed_at: isoDateSchema.nullable(),
  created_at: isoDateSchema,
});
export type AccessRequest = z.infer<typeof accessRequestSchema>;

export const serviceCategorySchema = z.object({
  id: uuidSchema,
  tenant_id: uuidSchema,
  name: z.string(),
  is_active: z.boolean(),
  sort_order: z.number().int().nonnegative(),
});
export type ServiceCategory = z.infer<typeof serviceCategorySchema>;

export const propertySchema = z.object({
  id: uuidSchema,
  tenant_id: uuidSchema,
  organization_id: uuidSchema,
  name: z.string(),
  address: z.string(),
  type: z.string(),
  rentable_sf: z.number().int().nonnegative().nullable(),
  building_count: z.number().int().positive().nullable(),
  deleted_at: isoDateSchema.nullable(),
});
export type Property = z.infer<typeof propertySchema>;

export const rfpSchema = z.object({
  id: uuidSchema,
  tenant_id: uuidSchema,
  property_id: uuidSchema,
  category_id: uuidSchema,
  created_by: uuidSchema,
  contact_user_id: uuidSchema,
  title: z.string().max(120),
  description_html: z.string(),
  notes: z.string().nullable().optional(),
  due_date: isoDateSchema,
  open_budget: z.boolean(),
  budget_min: z.number().nonnegative().nullable(),
  budget_max: z.number().nonnegative().nullable(),
  union_pref: unionPrefSchema,
  site_visit_required: z.boolean(),
  site_visit_at: isoDateSchema.nullable(),
  status: rfpStatusSchema,
  published_at: isoDateSchema.nullable(),
  closed_at: isoDateSchema.nullable(),
  awarded_bid_id: uuidSchema.nullable(),
  awarded_at: isoDateSchema.nullable(),
});
export type Rfp = z.infer<typeof rfpSchema>;

export const bidSchema = z.object({
  id: uuidSchema,
  tenant_id: uuidSchema,
  rfp_id: uuidSchema,
  vendor_org_id: uuidSchema,
  submitted_by: uuidSchema,
  total_amount: z.number().nonnegative(),
  scope_html: z.string(),
  inclusions: z.string().nullable(),
  exclusions: z.string().nullable(),
  timeline: z.string().nullable(),
  warranty: z.string().nullable(),
  notes: z.string().nullable(),
  status: bidStatusSchema,
  submitted_at: isoDateSchema,
});
export type Bid = z.infer<typeof bidSchema>;

export const bidDeclineSchema = z.object({
  id: uuidSchema,
  tenant_id: uuidSchema,
  rfp_id: uuidSchema,
  vendor_org_id: uuidSchema,
  declined_by: uuidSchema,
  reason: declineReasonSchema,
  explanation: z.string().nullable(),
  declined_at: isoDateSchema,
});
export type BidDecline = z.infer<typeof bidDeclineSchema>;

export const attachmentSchema = z.object({
  id: uuidSchema,
  tenant_id: uuidSchema,
  owner_type: attachmentOwnerTypeSchema,
  owner_id: uuidSchema,
  storage_key: z.string(),
  filename: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int().nonnegative().max(25 * 1024 * 1024),
  uploaded_by: uuidSchema,
  scan_status: scanStatusSchema,
});
export type Attachment = z.infer<typeof attachmentSchema>;

export const trainingResourceSchema = z.object({
  id: uuidSchema,
  tenant_id: uuidSchema,
  title: z.string(),
  description: z.string().nullable(),
  type: trainingTypeSchema,
  url_or_storage_key: z.string(),
  audience: trainingAudienceSchema,
  cover_image_key: z.string().nullable(),
  sort_order: z.number().int().nonnegative(),
  is_active: z.boolean(),
});
export type TrainingResource = z.infer<typeof trainingResourceSchema>;

export const subscriptionSchema = z.object({
  id: uuidSchema,
  tenant_id: uuidSchema,
  stripe_subscription_id: z.string(),
  status: billingStatusSchema,
  current_period_end: isoDateSchema,
  grace_until: isoDateSchema.nullable(),
  cancel_requested_at: isoDateSchema.nullable(),
});
export type Subscription = z.infer<typeof subscriptionSchema>;

export const syncRunSchema = z.object({
  id: uuidSchema,
  tenant_id: uuidSchema,
  trigger: syncTriggerSchema,
  started_at: isoDateSchema,
  finished_at: isoDateSchema.nullable(),
  created_count: z.number().int().nonnegative(),
  updated_count: z.number().int().nonnegative(),
  deactivated_count: z.number().int().nonnegative(),
  error_count: z.number().int().nonnegative(),
});
export type SyncRun = z.infer<typeof syncRunSchema>;

export const syncErrorSchema = z.object({
  id: uuidSchema,
  tenant_id: uuidSchema,
  sync_run_id: uuidSchema,
  novi_member_id: z.string().nullable(),
  message: z.string(),
});
export type SyncError = z.infer<typeof syncErrorSchema>;

export const emailTemplateSchema = z.object({
  id: uuidSchema,
  tenant_id: uuidSchema,
  event_key: z.string(),
  subject: z.string(),
  body_html: z.string(),
  body_text: z.string(),
});
export type EmailTemplate = z.infer<typeof emailTemplateSchema>;

export const activityEventSchema = z.object({
  id: uuidSchema,
  tenant_id: uuidSchema,
  actor_user_id: uuidSchema,
  event_type: z.string(),
  entity_type: z.string(),
  entity_id: uuidSchema,
  summary: z.string(),
  created_at: isoDateSchema,
});
export type ActivityEvent = z.infer<typeof activityEventSchema>;
