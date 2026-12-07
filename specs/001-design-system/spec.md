# Spec 001: Design System & Shared UI Primitives

**Status:** Draft (Pending Approval)
**Sources:** SOW §11 · Stitch `TrustedBid — Design System` & `design-57b683.md`

## 1. User Stories
- As a developer, I need all Tailwind/shadcn theme tokens (`globals.css`) and shared UI primitives (`PageHeader`, `MetricTile`, `StatusChip`, `EmptyState`, `ConfirmDialog`, `DataTable`) to match Stitch so every screen looks cohesive without hard-coding hex colors.

## 2. Acceptance Criteria
- **Given** `globals.css` is loaded, **when** any shadcn `Button`, `Card`, `Input`, or `Badge` renders, **then** primary uses `#0E3A5D`, background uses `#FAFAFA`, cards use `#FFFFFF` with `#E4E4E7` borders, radius is `6px` (`0.375rem`), `--font-sans` resolves to `Inter`, and `--font-mono` resolves to `JetBrains Mono`.
- **Given** a currency, date, percentage, or ID value, **when** rendered in a `MetricTile` or `DataTable`, **then** it uses `font-mono tabular-nums` so columns align vertically.
- **Given** a `StatusChip`, **when** given any status (`active`, `pending`, `past_due`, `draft`, `closed`, `cancelled`, `awarded`, `submitted`, `not_selected`), **then** it renders a `6px` colored dot indicator alongside the label.
- **Given** a `DataTable`, **when** rendered with columns and rows, **then** column headers are uppercase (`text-xs font-semibold uppercase tracking-wider text-zinc-500`), rows have generous padding, and loading/empty states are handled cleanly.

## 3. UI States
- **Loading:** Skeleton rows/cards matching the table/tile layout.
- **Empty:** `EmptyState` with icon, title, description, and optional primary CTA.
