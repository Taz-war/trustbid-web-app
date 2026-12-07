# Spec 040: BOMA Team Dashboard

**Status:** Draft (Pending Approval)
**Sources:** SOW §6.1 · ERD `rfps`, `bids`, `users`, `activity_events`

## 1. Acceptance Criteria
- **Given** `/admin/dashboard`, **when** rendered, **then** KPI `MetricTile` cards show Active PMs (90d), Active Vendors (90d), RFPs Posted (MTD/YTD), Bids Submitted (MTD/YTD), Bid Response Rate (90d), Bids Awarded (MTD/YTD), and Total Dollars Transacted (`font-mono tabular-nums`).
- **Given** `/admin/dashboard`, **when** rendered, **then** a 12-month engagement bar chart (RFPs posted vs Bids submitted), Top Companies / Top Services lists, and Recent Activity Feed (last 20 events) are displayed.
