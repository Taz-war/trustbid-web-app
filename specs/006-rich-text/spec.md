# Spec 006: Rich Text Editor (Tiptap)

**Status:** Draft (Pending Approval)
**Sources:** SOW §3, §4 · ERD `rfps.description_html`, `bids.scope_html`

## 1. User Stories
- As a PM or Vendor, I can format RFP descriptions and Bid scopes with headings, bold, italic, bullet/numbered lists, and links, producing clean HTML.

## 2. Acceptance Criteria
- **Given** the `RichTextEditor` component, **when** typing and toggling toolbar buttons (Bold, Italic, Bullet List, Ordered List), **then** it outputs valid HTML via `onChange(html)`.
- **Given** read-only HTML (`description_html`, `scope_html`), **when** rendered on detail/comparison screens, **then** it is sanitized and styled with clean typography.
