# TrustedBid — Project Constitution (`000-constitution`)

These principles are non-negotiable across every spec and implementation in `trustedbid-web`:

## 1. Visual & Design System (Stitch Reference)
- **Primary Brand Color:** `#0E3A5D` (Deep Navy) for primary CTAs, headers, active nav, and key figures.
- **Secondary Accent:** `#0D9488` (Teal).
- **Surfaces & Borders:** `#FAFAFA` page background, `#FFFFFF` cards with `#E4E4E7` hairline borders and `shadow-sm`.
- **Typography:** `Inter` (`--font-sans`) for all UI, headings (`tracking-tight`), and labels; `JetBrains Mono` (`font-mono tabular-nums`) for all currency amounts, percentages, dates, and IDs.
- **Radius:** `6px` (`--radius: 0.375rem` / `rounded-md`) across inputs, buttons, and cards. No pill-shaped primary buttons.
- **Status Chips:** Badge with a `6px` colored dot indicator alongside text.
- **Avoid:** Gradient hero backgrounds, floating drop-shadow cards, emoji as icons, centered marketing hero sections.

## 2. Role Isolation & Security
- **Four Roles:** `PM` (Property Manager), `VENDOR` (Associate Member), `BOMA_TEAM` (Chapter Staff), `OPERATOR` (Super-Admin).
- **Separate Login Portals:** `/pm/login`, `/vendor/login`, `/admin/login` (plus `/operator/login`).
- **Strict Data Isolation (enforced in both MSW mocks and Fastify):**
  - A PM can never see another PM's RFPs, properties, or bids.
  - A Vendor can never see another Vendor's bids or dollar amounts.
  - A Vendor only sees RFPs matching their organization's active `service_categories`.
  - Bid data is never exposed in the Find Vendors directory.

## 3. Contract-First API Architecture
- All request/response shapes live in `src/lib/api/schemas/` (Zod) and `src/lib/api/endpoints.md`.
- Fastify manages authentication via **httpOnly session cookies** (`credentials: "include"`).
- MSW (`NEXT_PUBLIC_API_MOCKING=on`) simulates the full backend with `localStorage` persistence so state survives page reloads during frontend development.

## 4. Quality & Accessibility
- Every data-driven screen must explicitly handle **Loading**, **Empty**, **Error**, and **Permission-Denied** states.
- Responsive design: Desktop + Mobile drawer/layouts required.
- Keyboard navigation, proper `<label>` associations, and WCAG AA contrast.
