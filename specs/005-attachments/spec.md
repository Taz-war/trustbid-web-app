# Spec 005: Document Attachments Component

**Status:** Draft (Pending Approval)
**Sources:** SOW §7 · ERD `attachments`

## 1. User Stories
- As a PM or Vendor, I can upload up to 10 files (PDF, .doc, .docx, .xls, .xlsx, JPG, PNG; max 25MB each) to an RFP or Bid, see upload progress and scan status, and remove files before submitting.

## 2. Acceptance Criteria
- **Given** a file larger than 25MB or an unsupported extension, **when** selected, **then** it is rejected client-side with a clear error message and never uploaded.
- **Given** 10 files already attached, **when** trying to add another, **then** the dropzone is disabled with a max-files notice.
- **Given** an uploaded attachment, **when** rendered in detail/comparison views, **then** it shows filename, size, and download action.
