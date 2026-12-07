# Spec 010: PM My RFPs Dashboard & Management Table

**Status:** Draft (Pending Approval)
**Sources:** SOW §3 · ERD `rfps`, `properties`, `service_categories`, `bids` · Stitch `1. My RFPs Dashboard & Management Table`

## 1. User Stories
- As a Property Manager, I can view summary metrics (Active RFPs, Drafts, Bids Received, Awarded) and filter/search my RFPs by status, category, or keyword.
- As a Property Manager, I can open the Create New RFP slide-over drawer directly from this page.

## 2. Acceptance Criteria
- **Given** a signed-in PM, **when** visiting `/pm/rfps`, **then** 4 `MetricTile` cards render across the top (Active RFPs, Drafts, Total Bids Received, Awarded YTD) with `font-mono tabular-nums`.
- **Given** status tabs (`All`, `Draft`, `Active`, `Closed`, `Cancelled`) and a search input, **when** filtering, **then** the URL query state updates and the table updates to match.
- **Given** a PM with no RFPs, **when** viewing `/pm/rfps`, **then** `EmptyState` renders with a "Create RFP" button.
