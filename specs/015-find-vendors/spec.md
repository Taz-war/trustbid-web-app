# Spec 015: Find Vendors Directory & Detailed Profile Drawer

**Status:** Draft (Pending Approval)
**Sources:** SOW §5.1 · ERD `organizations`, `vendor_categories`, `users` · Stitch `2. Find Vendors Directory`, `3. Vendor Detailed Profile View`

## 1. User Stories
- As a PM, I can search active vendors by company name/keyword, filter by service category and geography, toggle card/list view, sort A–Z or by most recently active, and open a vendor's profile drawer (showing description, categories, geography, contact name, email, phone — never bid data).

## 2. Acceptance Criteria
- **Given** `/pm/vendors`, **when** filtering by category, geography, or search text, **then** matching vendors update immediately and empty results show `EmptyState`.
- **Given** a vendor card or row, **when** clicked, **then** a slide-over drawer displays full contact details and categories without any bid amounts or bid history.
