# Spec 012: PM RFP Detail, Lifecycle Actions & Calendar Export

**Status:** Draft (Pending Approval)
**Sources:** SOW §3, §8 · ERD `rfps`, `rfp_notifications`, `attachments`

## 1. User Stories
- As a PM, I can inspect an RFP's full scope, attachments, notified/bid/decline counts, export its due date to Google Calendar or `.ics` (Outlook/Apple), and publish, close, or cancel the RFP with confirmation.

## 2. Acceptance Criteria
- **Given** an `active` RFP, **when** clicking "Cancel RFP", **then** a `ConfirmDialog` warns that all notified vendors will be emailed before changing status to `cancelled`.
- **Given** any RFP, **when** clicking "Export to Calendar", **then** the PM can open a Google Calendar URL or download a valid `.ics` file for the bid due date.
