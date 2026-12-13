import { z } from "zod";

export const uuidSchema = z.string().uuid();
export const isoDateSchema = z.string().datetime({ offset: true }).or(z.string().min(1));

export const userRoleSchema = z.enum(["BOMA_TEAM", "PM", "VENDOR", "OPERATOR"]);
export type UserRole = z.infer<typeof userRoleSchema>;

export const orgTypeSchema = z.enum(["PM", "VENDOR", "CHAPTER"]);
export type OrgType = z.infer<typeof orgTypeSchema>;

export const activeStatusSchema = z.enum(["active", "inactive"]);
export type ActiveStatus = z.infer<typeof activeStatusSchema>;

export const billingStatusSchema = z.enum(["active", "past_due", "suspended"]);
export type BillingStatus = z.infer<typeof billingStatusSchema>;

export const rfpStatusSchema = z.enum(["draft", "active", "closed", "cancelled"]);
export type RfpStatus = z.infer<typeof rfpStatusSchema>;

export const unionPrefSchema = z.enum(["union_only", "non_union", "no_preference"]);
export type UnionPref = z.infer<typeof unionPrefSchema>;

export const bidStatusSchema = z.enum(["submitted", "awarded", "not_selected"]);
export type BidStatus = z.infer<typeof bidStatusSchema>;

export const declineReasonSchema = z.enum([
  "outside_service_area",
  "outside_scope",
  "capacity_timing",
  "budget_concerns",
  "project_requirements",
  "other",
]);
export type DeclineReason = z.infer<typeof declineReasonSchema>;

export const DECLINE_REASON_LABELS: Record<DeclineReason, string> = {
  outside_service_area: "Outside my service area",
  outside_scope: "Outside my scope of work",
  capacity_timing: "Capacity / timing conflict",
  budget_concerns: "Budget concerns",
  project_requirements: "Project requirements",
  other: "Other",
};

export const accessRequestStatusSchema = z.enum(["pending", "approved", "declined"]);
export type AccessRequestStatus = z.infer<typeof accessRequestStatusSchema>;

export const trainingTypeSchema = z.enum(["video", "pdf", "word"]);
export type TrainingType = z.infer<typeof trainingTypeSchema>;

export const trainingAudienceSchema = z.enum(["PM", "VENDOR", "BOTH"]);
export type TrainingAudience = z.infer<typeof trainingAudienceSchema>;

export const attachmentOwnerTypeSchema = z.enum(["rfp", "bid", "training"]);
export type AttachmentOwnerType = z.infer<typeof attachmentOwnerTypeSchema>;

export const scanStatusSchema = z.enum(["pending", "clean", "flagged"]);
export type ScanStatus = z.infer<typeof scanStatusSchema>;

export const syncTriggerSchema = z.enum(["nightly", "manual"]);
export type SyncTrigger = z.infer<typeof syncTriggerSchema>;

export const apiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  fieldErrors: z.record(z.string(), z.array(z.string())).optional(),
});
export type ApiErrorPayload = z.infer<typeof apiErrorSchema>;

export const paginationMetaSchema = z.object({
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
});
export type PaginationMeta = z.infer<typeof paginationMetaSchema>;
