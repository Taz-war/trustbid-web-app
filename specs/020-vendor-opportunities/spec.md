# Spec 020: Vendor Opportunities Feed

**Status:** Draft (Pending Approval)
**Sources:** SOW §4 · ERD `rfps`, `vendor_categories` · Stitch `1. Opportunities Feed (Matching Category RFPs)`

## 1. User Stories
- As a Vendor, I can view all `active` RFPs matching my organization's service categories, see summary tiles (Open Opportunities, Pending Response, Bids Submitted), and filter by search keyword or response status.

## 2. Acceptance Criteria
- **Given** a signed-in Vendor, **when** visiting `/vendor/opportunities`, **then** only `active` RFPs matching their categories are listed (enforced by MSW/API).
- **Given** an opportunity where the vendor has already submitted a bid or declined, **when** rendered in the feed, **then** a status chip (`Submitted` or `Declined`) is shown.
- **Given** a Vendor with no matching open RFPs, **when** viewing `/vendor/opportunities`, **then** `EmptyState` renders explaining that new matching RFPs will appear here.
