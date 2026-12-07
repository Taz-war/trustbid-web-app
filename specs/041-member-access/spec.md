# Spec 041 & 042: Member Access, User Management & CSV Roster Import

**Status:** Draft (Pending Approval)
**Sources:** SOW §6.2, §9 · ERD `access_requests`, `users`, `organizations` · Stitch `1. CSV Member Roster Upload & Validation Engine`

## 1. Acceptance Criteria
- **Given** `/admin/members`, **when** viewing tabs (`Pending`, `Approved`, `Declined`, `All`), **then** BOMA Team can approve/decline pending access requests, add/edit/deactivate PM and Vendor accounts, and view last login / activity.
- **Given** `/admin/members/import`, **when** uploading a `.csv` file, **then** the client parses rows, verifies column mapping, reports row-level validation errors (e.g. `Row 3: missing email`), and imports valid records with duplicate detection by email.
