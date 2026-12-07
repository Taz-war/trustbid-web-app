# Spec 002: API Contract & Persistent MSW Mock Layer

**Status:** Draft (Pending Approval)
**Sources:** SOW §2, §10 · ERD (all 17 tables)

## 1. User Stories
- As a frontend developer, I want MSW mocks to persist changes in `localStorage` so creating an RFP, submitting a bid, or approving a member survives page reloads.
- As a backend developer, I want `src/lib/api/endpoints.md` and `src/lib/api/schemas/` to enforce the exact role-isolation rules so Fastify can implement them 1:1.

## 2. Acceptance Criteria
- **Given** `NEXT_PUBLIC_API_MOCKING=on`, **when** a user creates an RFP or submits a bid and refreshes the browser, **then** the new record is still present (persisted in `localStorage` with a "Reset Demo Data" helper).
- **Given** a signed-in `PM`, **when** requesting `/api/v1/pm/rfps`, **then** only RFPs belonging to that PM's `organization_id` are returned.
- **Given** a signed-in `VENDOR`, **when** requesting `/api/v1/vendor/opportunities`, **then** only `active` RFPs matching that vendor's `vendor_categories` are returned, and no other vendor's bids are ever exposed.
- **Given** a signed-in `VENDOR`, **when** requesting `/api/v1/pm/*` or `/api/v1/admin/*`, **then** MSW returns `403 Forbidden`.
