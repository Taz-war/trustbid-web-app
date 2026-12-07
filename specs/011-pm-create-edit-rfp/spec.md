# Spec 011: Create & Edit RFP Slide-Over Drawer + Vendor Targeting

**Status:** Draft (Pending Approval)
**Sources:** SOW §3 · ERD `rfps`, `attachments` · Stitch `2. Create New RFP Slide-Over Drawer`, `1. RFP Creation & Vendor Targeting`

## 1. User Stories
- As a PM, I can create or edit an RFP in a slide-over drawer (or `/pm/rfps/new`), using the `RichTextEditor` for scope, `FileUpload` for up to 10 attachments, and see a live count of matching vendors who will be notified when published.

## 2. Acceptance Criteria
- **Given** a PM selecting a `Service Category`, **when** the category changes, **then** a vendor targeting preview displays how many active chapter vendors match that category.
- **Given** a PM filling all required fields (Property, Title <= 120 chars, Category, Scope HTML, Due Date, Contact), **when** clicking "Save as Draft", **then** a `draft` RFP is saved; **when** clicking "Publish RFP", **then** it is published (`active`) and matching vendors are notified.
- **Given** an existing `draft` RFP, **when** clicking "Edit", **then** the form pre-fills all fields and attachments for editing.
