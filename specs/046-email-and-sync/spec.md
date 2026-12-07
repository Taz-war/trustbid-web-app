# Spec 046 & 047: Email Templates, Audit Log & Novi AMS Sync Monitor

**Status:** Draft (Pending Approval)
**Sources:** SOW §8, §9.1 · ERD `email_templates`, `sync_runs`, `sync_errors` · Stitch `3. Email Notification Templates & Transactional Audit Log`

## 1. Acceptance Criteria
- **Given** `/admin/settings/email-templates`, **when** selecting an `event_key`, **then** BOMA Team can edit subject, HTML body, plain-text fallback, and preview the rendered email.
- **Given** `/admin/sync`, **when** clicking "Sync Now", **then** a manual Novi AMS sync run is triggered and the run history table updates with created/updated/deactivated/error counts.
