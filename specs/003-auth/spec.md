# Spec 003: Role-Specific Auth, Access Requests & Route Guards

**Status:** Draft (Pending Approval)
**Sources:** SOW §2, §6.2, §10 · ERD `users`, `access_requests` · Stitch `3. Public Chapter Member Access Request Form`

## 1. User Stories
- As a PM, Vendor, or BOMA Team member, I sign in at my role's dedicated URL (`/pm/login`, `/vendor/login`, `/admin/login`) using Fastify httpOnly session cookies.
- As a prospective member, I can submit an access request at `/request-access`.
- As a user who forgot my password or needs email verification, I can complete `/forgot-password`, `/reset-password`, and `/verify-email`.

## 2. Acceptance Criteria
- **Given** a user on `/pm/login`, **when** they enter valid `VENDOR` credentials, **then** login is rejected with a clear role-mismatch message.
- **Given** an unauthenticated user visiting `/pm/rfps`, `/vendor/opportunities`, or `/admin/dashboard`, **when** the page loads, **then** they are redirected to the matching role login page (`/pm/login`, `/vendor/login`, `/admin/login`).
- **Given** a user signed in as `VENDOR` visiting `/pm/rfps` or `/admin/dashboard`, **when** the shell checks their role, **then** they see a `403 Forbidden` state with a link back to their own portal.
- **Given** a tenant with `billing_status === "suspended"`, **when** any non-admin member signs in, **then** they are routed to `/suspended`.

## 3. UI States
- **Loading:** Disabled submit button with spinner.
- **Error:** Inline alert banner for invalid credentials, expired reset token, or network failure.
- **Success:** Confirmation state on `/request-access`, `/forgot-password`, `/reset-password`, `/verify-email`.
