# Spec 045: Chapter Paywall & Stripe Billing

**Status:** Draft (Pending Approval)
**Sources:** SOW §6.4 · ERD `tenants`, `subscriptions` · Stitch `3. Chapter Subscription Past-Due & Grace Period Lockout`

## 1. Acceptance Criteria
- **Given** `/admin/billing`, **when** rendered, **then** subscription status (`Active` / `Past Due` / `Suspended`), monthly amount, card on file, invoice history table with PDF receipt links, update-card flow, and cancel-at-period-end action are displayed.
