# Spec 021: Vendor Bid Submission Studio & Decline Flow

**Status:** Draft (Pending Approval)
**Sources:** SOW §4 · ERD `bids`, `bid_declines`, `attachments` · Stitch `2. Bid Submission Studio (Vendor Work Bench)`

## 1. User Stories
- As a Vendor, I can review an RFP's full scope, attachments, and due date (with Google Calendar / `.ics` export), then either submit a structured bid (with `RichTextEditor` scope, tabular currency amount, inclusions, exclusions, timeline, warranty, notes, and `FileUpload` attachments) or decline with one of the 6 SOW reasons.

## 2. Acceptance Criteria
- **Given** an open opportunity at `/vendor/opportunities/[id]`, **when** the Vendor fills Total Bid Amount and Scope of Work and clicks "Submit Bid", **then** the bid is recorded and the screen switches to a read-only Bid Submitted confirmation state.
- **Given** the Decline modal, **when** the Vendor selects `Other`, **then** the free-text explanation field is required before "Confirm Decline" is enabled.
- **Given** an RFP that is `closed` or `cancelled`, **when** viewed by a Vendor, **then** bid submission and decline controls are disabled.
