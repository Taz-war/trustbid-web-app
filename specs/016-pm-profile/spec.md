# Spec 016: Property Manager Profile & Notification Preferences

**Status:** Draft (Pending Approval)
**Sources:** SOW §5.2 · ERD `users` · Stitch `1. Property Manager Profile & Notification Preferences`

## 1. User Stories
- As a PM, I can edit my contact name, email, phone, job title, email notification preferences (`bid_submitted`, `due_date_reminders`, `system_announcements`), and change my password (company name is read-only).

## 2. Acceptance Criteria
- **Given** `/pm/profile`, **when** updating contact info or notification toggles and clicking "Save Profile", **then** the session user updates and persists.
- **Given** the "Change Password" section, **when** submitting current + new password, **then** a confirmation message is shown.
