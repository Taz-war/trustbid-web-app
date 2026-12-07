# Spec 050–052: Super-Admin Operator Console

**Status:** Approved
**Sources:** SOW §2, §6.4, §9.1 · ERD `tenants`, `sync_runs` · Stitch `1. Global Chapters & Tenant Management Dashboard`, `2. Chapter Provisioning & Configuration Modal`

## 1. Acceptance Criteria
- **Given** a signed-in `OPERATOR` at `/operator`, **when** rendered, **then** global chapter metrics and a tenant table (Name, Slug, Novi Domain, Billing Status, Grace Period) are displayed.
- **Given** the "Provision Chapter" modal, **when** creating or editing a tenant's Novi domain, subscription price, or grace period, **then** changes persist.
