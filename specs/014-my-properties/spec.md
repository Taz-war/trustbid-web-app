# Spec 014: My Properties Portfolio Management

**Status:** Draft (Pending Approval)
**Sources:** SOW §3 · ERD `properties` · Stitch `1. My Properties Portfolio Management`

## 1. User Stories
- As a PM, I can view, add, edit, and soft-delete properties (name, address, type, rentable SF, building count) in my portfolio.

## 2. Acceptance Criteria
- **Given** a signed-in PM at `/pm/properties`, **when** clicking "Add Property", **then** a modal/drawer creates a property and persists it in the portfolio table.
- **Given** an existing property, **when** clicking "Edit", **then** its fields update; **when** clicking "Delete" and confirming in `ConfirmDialog`, **then** it is soft-deleted.
