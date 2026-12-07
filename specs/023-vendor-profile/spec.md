# Spec 023: Vendor Profile & Service Category Configuration

**Status:** Draft (Pending Approval)
**Sources:** SOW §5.3 · ERD `users`, `organizations`, `vendor_categories` · Stitch `3. Vendor Profile & Service Category Configuration`

## 1. User Stories
- As a Vendor, I can edit everything in the PM profile plus my company description, multi-select service categories (driving RFP alert matching), and service geography.

## 2. Acceptance Criteria
- **Given** `/vendor/profile`, **when** toggling service categories and saving, **then** `/vendor/opportunities` immediately reflects the updated category matching.
