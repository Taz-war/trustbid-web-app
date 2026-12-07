# Spec 022: My Bids & Outcome Dashboard (ROI Tracker)

**Status:** Draft (Pending Approval)
**Sources:** SOW §4 · ERD `bids`, `rfps` · Stitch `3. My Bids & Outcome Dashboard (ROI Tracker)`

## 1. User Stories
- As a Vendor, I can view all bids I've submitted across RFPs, track my win rate and total awarded volume (`font-mono tabular-nums`), and filter by bid status (`All`, `Submitted`, `Awarded`, `Not Selected`).

## 2. Acceptance Criteria
- **Given** a signed-in Vendor at `/vendor/bids`, **when** rendered, **then** 4 `MetricTile` cards show `Bids Submitted`, `Awards Won`, `Win Rate`, and `Total Awarded ($)` in `font-mono tabular-nums`.
- **Given** a list of submitted bids, **when** clicking an RFP title, **then** it navigates to `/vendor/opportunities/[rfp_id]` to inspect the submitted bid details.
