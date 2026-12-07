# Spec 004: App Shell, Topbar, Breadcrumbs & Zero-404 Navigation

**Status:** Draft (Pending Approval)
**Sources:** SOW §11 · Stitch Sidebar & Header frames

## 1. User Stories
- As any signed-in user, I see a labeled left sidebar with the chapter logo, my role label, role-specific navigation, a top breadcrumb bar with tenant badge and user menu, and zero 404 links.

## 2. Acceptance Criteria
- **Given** a signed-in user on desktop (`>= 1024px`), **when** viewing any `(app)` route, **then** the left sidebar (`w-60`), topbar with breadcrumb trail (`Role > Section`), tenant badge (`BOMA/Suburban Chicago`), and user pill are visible.
- **Given** a signed-in user on mobile (`< 1024px`), **when** tapping the menu button, **then** the sidebar opens as a slide-over drawer.
- **Given** every sidebar link for `PM`, `VENDOR`, `BOMA_TEAM`, and `OPERATOR`, **when** clicked, **then** it resolves to a valid page (no 404s; unbuilt MVP/Admin screens show a clean "Coming in Milestone X" stub until implemented).
- **Given** a `past_due` tenant subscription, **when** any `BOMA_TEAM` user views the app, **then** a persistent amber warning banner links to `/admin/billing`.
