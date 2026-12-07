# Spec 030: Training Hub (PM & Vendor Views)

**Status:** Draft (Pending Approval)
**Sources:** SOW §6.5 · ERD `training_resources`

## 1. User Stories
- As a PM (`/pm/training`) or Vendor (`/vendor/training`), I can browse and search active training resources targeted to my role, play embedded videos, or open PDF/Word guides.

## 2. Acceptance Criteria
- **Given** `/pm/training` or `/vendor/training`, **when** rendered, **then** only `is_active` resources matching the user's role (`PM`/`BOTH` or `VENDOR`/`BOTH`) are shown, with title search.
